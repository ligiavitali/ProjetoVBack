import bcrypt from 'bcrypt';
import * as usuariosRepo from '../repositories/usuariosRepository.js';

const SALT_ROUNDS = 10;

export async function listar() {
  return usuariosRepo.listAll();
}

export async function obter(id) {
  const u = await usuariosRepo.findById(id);
  if (!u) throw new Error('Usuário não encontrado');
  return u;
}

export async function criar(data) {
  const existente = await usuariosRepo.findByEmail(data.email);
  if (existente) throw new Error('Email já cadastrado');
  const senha_hash = await bcrypt.hash(data.senha, SALT_ROUNDS);
  return usuariosRepo.create({
    nome: data.nome,
    email: data.email,
    senha_hash,
    nivel_acesso: data.nivel_acesso || 'usuario',
  });
}

export async function atualizar(id, data, adminPodeResetarSenha = false) {
  const existente = await usuariosRepo.findById(id);
  if (!existente) throw new Error('Usuário não encontrado');
  if (data.email && data.email !== existente.email) {
    const outro = await usuariosRepo.findByEmail(data.email);
    if (outro) throw new Error('Email já cadastrado');
  }
  const payload = {
    nome: data.nome,
    email: data.email,
    nivel_acesso: data.nivel_acesso,
    ativo: data.ativo,
  };
  if (data.senha) {
    if (!adminPodeResetarSenha) throw new Error('Use a rota de alterar senha');
    payload.senha_hash = await bcrypt.hash(data.senha, SALT_ROUNDS);
  }
  return usuariosRepo.update(id, payload);
}

export async function excluir(id) {
  const existente = await usuariosRepo.findById(id);
  if (!existente) throw new Error('Usuário não encontrado');
  await usuariosRepo.update(id, { ativo: false });
  return { ok: true };
}

export async function ativarInativar(id, ativo) {
  return usuariosRepo.update(id, { ativo });
}
