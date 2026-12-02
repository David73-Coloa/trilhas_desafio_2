document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('inscricao-form');
  const nomeInput = document.getElementById('nome');
  const nascimentoInput = document.getElementById('nascimento');
  const cpfInput = document.getElementById('cpf');
  const emailInput = document.getElementById('email');
  const telefoneInput = document.getElementById('telefone');
  const termosCheckbox = document.getElementById('termos');
  const btnCancelar = document.querySelector('.btn-secondary');

  // --- MÁSCARAS DE FORMATAÇÃO ---
  nascimentoInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 8);
    if (v.length >= 5) {
      v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
    } else if (v.length >= 3) {
      v = `${v.slice(0, 2)}/${v.slice(2)}`;
    }
    e.target.value = v;
  });

  cpfInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
  });

  telefoneInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 2) {
      v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
    }
    if (v.length > 10) {
      v = `${v.slice(0, 10)}-${v.slice(10)}`;
    } else if (v.length > 9) {
      v = `${v.slice(0, 9)}-${v.slice(9)}`;
    }
    e.target.value = v;
  });

  // --- FUNÇÕES DE VALIDAÇÃO ESPECÍFICAS ---

  // 1. Valida CPF real (11 dígitos + cálculo dos dígitos verificadores)
  function validarCPF(cpf) {
    const numeros = cpf.replace(/\D/g, '');
    if (numeros.length !== 11 || /^(\d)\1{10}$/.test(numeros)) {
      return false;
    }

    let soma = 0;
    for (let i = 0; i < 9; i++) {
      soma += parseInt(numeros.charAt(i)) * (10 - i);
    }
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(numeros.charAt(9))) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) {
      soma += parseInt(numeros.charAt(i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(numeros.charAt(10))) return false;

    return true;
  }

  // 2. Valida Data de Nascimento (data existente no calendário + não pode ser futura)
  function validarDataNascimento(dataStr) {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dataStr)) return false;

    const [dia, mes, ano] = dataStr.split('/').map(Number);
    if (mes < 1 || mes > 12 || dia < 1 || ano < 1900) return false;

    const data = new Date(ano, mes - 1, dia);
    const dataExiste =
      data.getFullYear() === ano &&
      data.getMonth() === mes - 1 &&
      data.getDate() === dia;

    if (!dataExiste) return false;

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    return data <= hoje;
  }

  // --- EXIBIÇÃO E LIMPEZA DE ERROS ---
  function setError(input, message) {
    const group = input.parentElement;
    group.classList.add('error');

    let errorSpan = group.querySelector('.error-message');
    if (!errorSpan) {
      errorSpan = document.createElement('span');
      errorSpan.className = 'error-message';
      group.appendChild(errorSpan);
    }
    errorSpan.textContent = message;
  }

  function clearError(input) {
    const group = input.parentElement;
    group.classList.remove('error');

    const errorSpan = group.querySelector('.error-message');
    if (errorSpan) {
      errorSpan.remove();
    }
  }

  [nomeInput, nascimentoInput, cpfInput, emailInput, telefoneInput].forEach((input) => {
    input.addEventListener('input', () => clearError(input));
  });

  // --- VALIDAÇÃO NO ENVIO ---
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Nome
    if (nomeInput.value.trim().length < 3) {
      setError(nomeInput, 'Insira seu nome completo');
      isValid = false;
    }

    // Data de nascimento (existente e não futura)
    if (!validarDataNascimento(nascimentoInput.value)) {
      setError(nascimentoInput, 'Insira uma data de nascimento válida');
      isValid = false;
    }

    // CPF (11 dígitos + dígitos verificadores)
    if (!validarCPF(cpfInput.value)) {
      setError(cpfInput, 'Insira um CPF válido');
      isValid = false;
    }

    // E-mail (@ e domínio)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      setError(emailInput, 'Insira um e-mail válido');
      isValid = false;
    }

    // Telefone (DDD + número: 10 ou 11 dígitos, sem letras)
    const telefoneNumeros = telefoneInput.value.replace(/\D/g, '');
    if (telefoneNumeros.length < 10 || telefoneNumeros.length > 11) {
      setError(telefoneInput, 'Insira um número de telefone válido');
      isValid = false;
    }

    // Termos
    if (!termosCheckbox.checked) {
      alert('Você precisa aceitar os Termos e Condições para continuar.');
      isValid = false;
    }

    if (isValid) {
      alert('Inscrição realizada com sucesso no Programa Trilhas!');
      form.reset();
    }
  });

  btnCancelar.addEventListener('click', () => {
    form.reset();
    [nomeInput, nascimentoInput, cpfInput, emailInput, telefoneInput].forEach(clearError);
  });
});