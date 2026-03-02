import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import * as usuariosRepo from '../repositories/usuariosRepository.js';

const SALT_ROUNDS = 10;

export async function login(email, senha) {
  const usuario = await usuariosRepo.findByEmail(email);
  if (!usuario) {
    throw new Error('Email ou senha inválidos');
  }
  const senhaOk = await bcrypt.compare(senha, usuario.senha_hash);
  if (!senhaOk) {
    throw new Error('Email ou senha inválidos');
  }
  const token = jwt.sign(
    { id: usuario.id, email: usuario.email, nivel_acesso: usuario.nivel_acesso },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
  return {
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      nivel_acesso: usuario.nivel_acesso,
    },
  };
}

export async function solicitarRecuperacao(email) {
  const usuario = await usuariosRepo.findByEmail(email);
  if (!usuario) {
    return; // Não revelar se email existe ou não
  }
  const token = crypto.randomBytes(32).toString('hex');
  const validade = new Date(Date.now() + 60 * 60 * 1000); // 1h
  await usuariosRepo.update(usuario.id, {
    token_recuperacao: token,
    validade_token: validade,
  });
  return token; // Em produção, enviar por e-mail
}

export async function recuperarSenha(token, novaSenha) {
  const usuario = await usuariosRepo.findByToken(token);
  if (!usuario) {
    throw new Error('Token inválido ou expirado');
  }
  const senha_hash = await bcrypt.hash(novaSenha, SALT_ROUNDS);
  await usuariosRepo.update(usuario.id, {
    senha_hash,
    token_recuperacao: null,
    validade_token: null,
  });
  return { ok: true };
}

export async function alterarSenha(usuarioId, senhaAtual, novaSenha) {
  const usuario = await usuariosRepo.findById(usuarioId);
  if (!usuario) throw new Error('Usuário não encontrado');
  const row = await usuariosRepo.findByEmail(usuario.email); // tem senha_hash
  const senhaOk = await bcrypt.compare(senhaAtual, row.senha_hash);
  if (!senhaOk) throw new Error('Senha atual incorreta');
  const senha_hash = await bcrypt.hash(novaSenha, SALT_ROUNDS);
  await usuariosRepo.update(usuarioId, { senha_hash });
  return { ok: true };
}
