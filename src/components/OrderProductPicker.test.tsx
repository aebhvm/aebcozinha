import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { OrderProductPicker } from './OrderProductPicker'
import type { Product } from '../types'

const products: Product[] = [
  { id: 1, name: 'Arroz', category: 'Alimentos', unit: 'kg', observations: null, active: true, created_at: '2026-12-02' },
  { id: 2, name: 'Farinha', category: 'Alimentos', unit: 'kg', observations: null, active: true, created_at: '2026-12-02' },
]

function Fixture() {
  const [value, setValue] = useState('')
  const [id, setId] = useState('')
  return <>
    <OrderProductPicker value={value} selectedId={id} products={products} matches={products.filter((p) => p.name.toLowerCase().includes(value.toLowerCase()))} onSearch={(next) => { setValue(next); setId('') }} onSelect={(product) => { setValue(product.name); setId(String(product.id)) }} />
    <input aria-label="Quantidade" />
    <output aria-label="Produto selecionado">{id}</output>
  </>
}

afterEach(cleanup)

describe('Seleção de produtos com lista automática', () => {
  it('abre ao digitar, filtra e seleciona ao clicar', () => {
    render(<Fixture />)
    expect(screen.queryByRole('listbox')).toBeNull()
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: 'Arro' } })
    expect(input.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    fireEvent.click(screen.getByRole('option', { name: /Arroz/ }))
    expect((input as HTMLInputElement).value).toBe('Arroz')
    expect(screen.getByLabelText('Produto selecionado').textContent).toBe('1')
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('permite abrir todos os produtos pela seta mesmo após uma seleção', () => {
    render(<Fixture />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Ar' } })
    fireEvent.click(screen.getByRole('option', { name: /Arroz/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Abrir lista de produtos' }))
    expect(screen.getAllByRole('option')).toHaveLength(2)
    fireEvent.click(screen.getByRole('option', { name: /Farinha/ }))
    expect(screen.getByLabelText('Produto selecionado').textContent).toBe('2')
  })

  it('permite navegar e selecionar pelo teclado', () => {
    render(<Fixture />)
    const input = screen.getByRole('combobox')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-activedescendant')).toContain('-2')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(screen.getByLabelText('Produto selecionado').textContent).toBe('2')
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('mostra a busca sem resultados e fecha com Escape ou clique fora', () => {
    render(<Fixture />)
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: 'inexistente' } })
    expect(screen.getByText('Nenhum produto encontrado.')).toBeTruthy()
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(screen.queryByRole('listbox')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Abrir lista de produtos' }))
    fireEvent.pointerDown(screen.getByLabelText('Quantidade'))
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('fecha com Tab para continuar o preenchimento', () => {
    render(<Fixture />)
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: 'Ar' } })
    fireEvent.keyDown(input, { key: 'Tab' })
    expect(screen.queryByRole('listbox')).toBeNull()
    expect((input as HTMLInputElement).value).toBe('Ar')
  })
})
