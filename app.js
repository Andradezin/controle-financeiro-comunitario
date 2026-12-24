const CHAVE = "controle_financeiro_comunitario_v2";
let lancamentos = JSON.parse(localStorage.getItem(CHAVE) || "[]");

const form = document.getElementById("form-lancamento");
const lista = document.getElementById("lista-lancamentos");
const elEntradas = document.getElementById("total-entradas");
const elSaidas = document.getElementById("total-saidas");
const elSaldo = document.getElementById("saldo");
const elStatus = document.getElementById("status-caixa");
const elContador = document.getElementById("contador-itens");

function formatarBRL(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function salvarERenderizar() {
  localStorage.setItem(CHAVE, JSON.stringify(lancamentos));

  let entradas = 0;
  let saidas = 0;
  lista.innerHTML = "";

  if (lancamentos.length === 0) {
    lista.innerHTML = '<p class="vazio">Nenhuma movimentação ainda. Use o formulário acima para começar.</p>';
  } else {
    lancamentos.forEach((item) => {
      if (item.tipo === "entrada") entradas += item.valor;
      else saidas += item.valor;

      const li = document.createElement("li");
      const ehEntrada = item.tipo === "entrada";
      const sinal = ehEntrada ? "+" : "-";
      const rotulo = ehEntrada ? "Entrou" : "Saiu";

      li.innerHTML = `
        <div>
          <span class="tag ${ehEntrada ? "tag-entrada" : "tag-saida"}">${rotulo}</span>
          <strong>${item.descricao}</strong><br />
          <small style="color:#94a3b8;">${item.data}</small>
        </div>
        <span class="${ehEntrada ? "valor-entrada" : "valor-saida"}">
          ${sinal} ${formatarBRL(item.valor)}
        </span>
      `;
      lista.appendChild(li);
    });
  }

  const saldo = entradas - saidas;
  elEntradas.textContent = formatarBRL(entradas);
  elSaidas.textContent = formatarBRL(saidas);
  elSaldo.textContent = formatarBRL(saldo);
  elContador.textContent = `${lancamentos.length} ${lancamentos.length === 1 ? "registro" : "registros"}`;

  if (lancamentos.length === 0) {
    elStatus.textContent = "Sem movimentações ainda";
  } else if (saldo > 0) {
    elStatus.textContent = "Caixa positivo (sobrou dinheiro)";
  } else if (saldo < 0) {
    elStatus.textContent = "Atenção: saiu mais do que entrou";
  } else {
    elStatus.textContent = "Caixa zerado (empatado)";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const descricao = document.getElementById("descricao").value.trim();
  const valor = parseFloat(document.getElementById("valor").value);
  const tipo = document.getElementById("tipo").value;
  if (!descricao || Number.isNaN(valor) || valor <= 0) return;

  lancamentos.unshift({
    descricao,
    valor,
    tipo,
    data: new Date().toLocaleString("pt-BR")
  });
  form.reset();
  salvarERenderizar();
});

document.getElementById("btn-exportar").addEventListener("click", () => {
  const linhas = ["Data;Tipo;Descricao;Valor"];
  lancamentos.forEach((i) => {
    const tipoTexto = i.tipo === "entrada" ? "Entrada" : "Saida";
    linhas.push(`${i.data};${tipoTexto};${i.descricao};${i.valor}`);
  });
  const blob = new Blob(["\uFEFF" + linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "caixa-facil.csv";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("btn-limpar").addEventListener("click", () => {
  if (!confirm("Apagar todas as movimentações do caixa?")) return;
  lancamentos = [];
  salvarERenderizar();
});

salvarERenderizar();
