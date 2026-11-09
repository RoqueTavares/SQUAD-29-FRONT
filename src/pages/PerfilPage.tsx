import { useState } from 'react'
import { User, Camera, Save, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ESTADOS_BRASIL } from '@/lib/constants'
import { useAuthContext } from '@/context/AuthContext'

export default function PerfilPage() {
  const navigate = useNavigate()
  const { usuario } = useAuthContext()
  const [primeiroNome, ...restoNome] = (usuario?.nome ?? '').split(' ')
  const [formData, setFormData] = useState({
    nome: primeiroNome,
    sobrenome: restoNome.join(' '),
    genero: 'Prefiro não dizer',
    estado: 'SP',
    email: usuario?.email ?? '',
    contato: '(11) 98765-4321',
    foto: null as File | null
  })
  const [previewFoto, setPreviewFoto] = useState<string | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData(prev => ({ ...prev, foto: file }))
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewFoto(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = () => {
    console.log('Dados salvos:', formData)
    alert('Perfil atualizado com sucesso!')
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[#94A3B8] hover:text-[#2563EB] mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar
      </button>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <h1 className="text-2xl font-bold text-[#0F172A] mb-8">Perfil do Usuário</h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Foto de Perfil */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="h-32 w-32 rounded-full bg-[#CBE1FF] flex items-center justify-center overflow-hidden border-4 border-[#2563EB]">
                {previewFoto ? (
                  <img src={previewFoto} alt="Foto de perfil" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-16 w-16 text-[#2563EB]" />
                )}
              </div>
              <label
                htmlFor="foto"
                className="absolute bottom-0 right-0 h-8 w-8 bg-[#2563EB] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#1D4ED8] transition-colors"
              >
                <Camera className="h-4 w-4 text-white" />
              </label>
              <input
                type="file"
                id="foto"
                accept="image/*"
                onChange={handleFotoChange}
                className="hidden"
              />
            </div>
            <p className="text-sm text-[#94A3B8] mt-4">Clique para alterar a foto</p>
          </div>

          {/* Formulário */}
          <div className="flex-1 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Nome
                </label>
                <input
                  type="text"
                  name="nome"
                  value={formData.nome}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Sobrenome
                </label>
                <input
                  type="text"
                  name="sobrenome"
                  value={formData.sobrenome}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Gênero
                </label>
                <select
                  name="genero"
                  value={formData.genero}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A]"
                >
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Outro">Outro</option>
                  <option value="Prefiro não dizer">Prefiro não dizer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                  Estado
                </label>
                <select
                  name="estado"
                  value={formData.estado}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A]"
                >
                  {ESTADOS_BRASIL.map(estado => (
                    <option key={estado} value={estado}>{estado}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                E-mail
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#94A3B8] mb-2">
                Contato
              </label>
              <input
                type="tel"
                name="contato"
                value={formData.contato}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A]"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-[#2563EB] text-white px-6 py-2 rounded-md hover:bg-[#1D4ED8] transition-colors font-medium"
              >
                <Save className="h-4 w-4" />
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
