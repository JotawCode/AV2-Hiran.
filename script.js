// Selecionando elementos do DOM
const form = document.getElementById('form-contas');
const tabelaCorpo = document.getElementById('tabela-corpo');
const msgVazia = document.getElementById('msg-vazia');
const totalDisplay = document.getElementById('total-display');

// Array para armazenar as contas
let contas = [];

// --- MÁSCARA DE MOEDA (R$) EM TEMPO REAL ---
const valorInput = document.getElementById('valor');

valorInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, ""); // Remove tudo que não é número
    // Divide por 100 para considerar os centavos e formata
    value = (Number(value) / 100).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
    e.target.value = value;
});

// Função para formatar moeda (R$) para exibição
const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
};

// Função para formatar data (dd/mm/aaaa)
const formatarData = (data) => {
    const dataObj = new Date(data);
    dataObj.setMinutes(dataObj.getMinutes() + dataObj.getTimezoneOffset());
    return new Intl.DateTimeFormat('pt-BR').format(dataObj);
};

// --- RENDERIZAR TABELA (Com aviso de vencido) ---
const renderizarTabela = () => {
    tabelaCorpo.innerHTML = ''; // Limpa a tabela antes de recriar

    if (contas.length === 0) {
        msgVazia.style.display = 'block';
        totalDisplay.textContent = 'Total a Pagar: R$ 0,00';
        return;
    }

    msgVazia.style.display = 'none';
    let total = 0;

    // Data de hoje zerada para comparação correta
    const hoje = new Date();
    hoje.setHours(0,0,0,0);

    contas.forEach((conta, index) => {
        const tr = document.createElement('tr');
        
        const classeStatus = conta.status === 'pago' ? 'status-pago' : 'status-pendente';
        const textoStatus = conta.status === 'pago' ? 'Pago' : 'Pendente';
        
        // Lógica de Vencimento
        const dataVencimento = new Date(conta.data + 'T00:00:00');
        let htmlData = formatarData(conta.data);

        // Se a data já passou E o status ainda é pendente
        if (dataVencimento < hoje && conta.status === 'pendente') {
            htmlData += `<span class="aviso-vencido">⚠️ Vencida!</span>`;
            // Deixa a linha levemente avermelhada
            tr.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'; 
        }

        // Define qual botão mostrar (Check ou Desfazer)
        const botaoAcao = conta.status === 'pendente' 
            ? `<button onclick="alternarStatus(${index})" class="btn-check" title="Marcar como pago">✅</button>`
            : `<button onclick="alternarStatus(${index})" class="btn-undo" title="Marcar como pendente">↩️</button>`;

        // Soma ao total apenas se estiver pendente
        if(conta.status === 'pendente') {
            total += parseFloat(conta.valor);
        }

        tr.innerHTML = `
            <td>${conta.descricao}</td>
            <td>${htmlData}</td>
            <td>${formatarMoeda(conta.valor)}</td>
            <td class="${classeStatus}">${textoStatus}</td>
            <td style="display: flex; gap: 5px;">
                ${botaoAcao}
                <button onclick="deletarConta(${index})" class="btn-delete" title="Excluir conta">🗑️</button>
            </td>
        `;
        tabelaCorpo.appendChild(tr);
    });

    totalDisplay.textContent = `Total Pendente: ${formatarMoeda(total)}`;
};

// --- FUNÇÕES DE AÇÃO ---

// Adicionar conta
form.addEventListener('submit', (event) => {
    event.preventDefault();

    // Limpa a formatação "R$" para salvar apenas o número (ex: 1200.50)
    let valorLimpo = document.getElementById('valor').value.replace(/\D/g, "") / 100;

    const novaConta = {
        descricao: document.getElementById('descricao').value,
        valor: valorLimpo,
        data: document.getElementById('data').value,
        status: document.getElementById('status').value
    };

    contas.push(novaConta);
    renderizarTabela();
    form.reset();
    document.getElementById('descricao').focus();
});

// Mudar status (Pago/Pendente)
window.alternarStatus = (index) => {
    contas[index].status = contas[index].status === 'pendente' ? 'pago' : 'pendente';
    renderizarTabela();
};

// Deletar conta
window.deletarConta = (index) => {
    if(confirm('Tem certeza que deseja excluir esta conta?')) {
        contas.splice(index, 1);
        renderizarTabela();
    }
};

// --- MODO ESCURO ---
const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
const bodyTag = document.body;

function switchTheme(e) {
    if (e.target.checked) {
        bodyTag.classList.add('dark-mode');
    } else {
        bodyTag.classList.remove('dark-mode');
    }
}

toggleSwitch.addEventListener('change', switchTheme);