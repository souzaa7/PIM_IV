import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Entrar from './Entrar'

// Substitui o contexto de autenticação: a página não chama a API de verdade.
const entrar = vi.fn()
vi.mock('../../contexto/AuthContext', async (original) => ({
  ...(await original()),
  useAuth: () => ({ usuario: null, entrar }),
}))

function renderizar() {
  render(
    <MemoryRouter initialEntries={['/entrar']}>
      <Routes>
        <Route path="/entrar" element={<Entrar />} />
        <Route path="/aluno" element={<h1>Área do aluno</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

function preencherEEnviar() {
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'aluno@aprendermais.com' } })
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: '123456' } })
  fireEvent.submit(screen.getByRole('button', { name: 'Entrar' }))
}

describe('Página Entrar', () => {
  beforeEach(() => vi.clearAllMocks())

  it('mostra o formulário de login', () => {
    renderizar()
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument()
    expect(screen.getByLabelText('Senha')).toBeInTheDocument()
  })

  it('entra e leva o aluno para a área dele', async () => {
    entrar.mockResolvedValue({ perfil: 'Aluno' })
    renderizar()
    preencherEEnviar()
    expect(entrar).toHaveBeenCalledWith('aluno@aprendermais.com', '123456')
    expect(await screen.findByText('Área do aluno')).toBeInTheDocument()
  })

  it('mostra a mensagem de erro quando o login falha', async () => {
    entrar.mockImplementation(async () => { throw new Error('E-mail ou senha inválidos.') })
    renderizar()
    preencherEEnviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.')
  })
})
