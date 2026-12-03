import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { certificados } from '../../servicos/api'
import ValidarCertificado from './ValidarCertificado'

vi.mock('../../servicos/api', () => ({ certificados: { validar: vi.fn() } }))

function validar(codigo) {
  fireEvent.change(screen.getByLabelText('Código do certificado'), { target: { value: codigo } })
  fireEvent.submit(screen.getByRole('button', { name: 'Validar' }))
}

describe('Página Validar certificado', () => {
  beforeEach(() => vi.clearAllMocks())

  it('mostra os dados quando o certificado é válido', async () => {
    certificados.validar.mockResolvedValue({ aluno: 'Marina', conteudo: 'Lógica de Programação', dataEmissao: '10/11/2026' })
    render(<ValidarCertificado />)
    validar('AM-2026-7F3A9C21')
    expect(certificados.validar).toHaveBeenCalledWith('AM-2026-7F3A9C21')
    const resultado = await screen.findByRole('status')
    expect(resultado).toHaveTextContent('Certificado válido.')
    expect(resultado).toHaveTextContent('Marina')
  })

  it('mostra erro quando o código não existe', async () => {
    certificados.validar.mockImplementation(async () => { throw new Error('Certificado não encontrado.') })
    render(<ValidarCertificado />)
    validar('AM-0000-XXXX')
    expect(await screen.findByRole('alert')).toHaveTextContent('Certificado não encontrado.')
    expect(screen.queryByText('Certificado válido.')).not.toBeInTheDocument()
  })
})
