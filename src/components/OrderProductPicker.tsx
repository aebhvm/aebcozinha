import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Product } from '../types'

type Props = {
  value: string
  selectedId: string
  products: Product[]
  matches: Product[]
  onSearch: (value: string) => void
  onSelect: (product: Product) => void
}

export function OrderProductPicker({ value, selectedId, products, matches, onSearch, onSelect }: Props) {
  const [open, setOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const options = showAll ? products : matches
  const index = Math.min(activeIndex, options.length - 1)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  useEffect(() => {
    if (open && index >= 0) listRef.current?.children[index]?.scrollIntoView?.({ block: 'nearest' })
  }, [open, index])

  function choose(product: Product) {
    onSelect(product)
    inputRef.current?.focus()
    setOpen(false)
    setActiveIndex(-1)
  }

  return (
    <div className="product-search order-product-picker" ref={containerRef}>
      <div className="order-product-control">
        <input
          id="order-product-search"
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Pesquisar produto"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && index >= 0 ? `${listId}-${options[index].id}` : undefined}
          autoComplete="off"
          placeholder="Digite ou escolha um produto"
          value={value}
          onChange={(event) => {
            onSearch(event.target.value)
            setShowAll(false)
            setActiveIndex(-1)
            setOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              setOpen(true)
              setActiveIndex(event.key === 'ArrowDown' ? Math.min(index + 1, options.length - 1) : Math.max(index - 1, 0))
            } else if (event.key === 'Enter' && open) {
              event.preventDefault()
              if (index >= 0) choose(options[index])
              else if (options.length === 1) choose(options[0])
            } else if (event.key === 'Escape' || event.key === 'Tab') {
              if (event.key === 'Escape') event.preventDefault()
              setOpen(false)
              setActiveIndex(-1)
            }
          }}
        />
        <button
          type="button"
          className="order-product-toggle"
          aria-label={open ? 'Fechar lista de produtos' : 'Abrir lista de produtos'}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => {
            inputRef.current?.focus()
            setShowAll(true)
            setActiveIndex(-1)
            setOpen(!open)
          }}
        >
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div className="product-suggestions" id={listId} role="listbox" aria-label="Produtos encontrados" ref={listRef}>
          {options.map((product, optionIndex) => (
            <button
              type="button"
              role="option"
              id={`${listId}-${product.id}`}
              key={product.id}
              aria-selected={selectedId === String(product.id)}
              tabIndex={-1}
              className={`product-suggestion${index === optionIndex ? ' order-product-option-active' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(product)}
            >
              <span>{product.name}</span>
              <small>{product.unit} · {product.category}</small>
            </button>
          ))}
          {options.length === 0 && <p className="product-suggestions-empty" role="status">Nenhum produto encontrado.</p>}
        </div>
      )}
    </div>
  )
}
