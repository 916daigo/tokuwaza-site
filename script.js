const TAX_RATE = 10 / 110; // 税込金額から消費税額を算出する係数(標準税率10%)

document.getElementById('jobHelper').addEventListener('change', (e) => {
  if (e.target.value !== '') {
    document.getElementById('businessType').value = e.target.value;
  }
});

document.getElementById('calcBtn').addEventListener('click', () => {
  const sales = parseFloat(document.getElementById('sales').value);
  const deemedPurchaseRate = parseFloat(document.getElementById('businessType').value);
  const purchasesInput = document.getElementById('purchases').value;
  const purchases = purchasesInput === '' ? null : parseFloat(purchasesInput);

  if (!sales || sales <= 0) {
    alert('課税売上高を正しく入力してください。');
    return;
  }

  const salesTax = Math.floor(sales * TAX_RATE);

  // 2割特例: 売上に係る消費税額の20%
  const taxUnder20 = Math.floor(salesTax * 0.2);

  // 簡易課税: 売上に係る消費税額 ×(1 - みなし仕入率)
  const taxSimplified = Math.floor(salesTax * (1 - deemedPurchaseRate));

  // 本則課税: 売上に係る消費税額 - 仕入に係る消費税額
  let taxStandard = null;
  if (purchases !== null && purchases > 0) {
    const purchaseTax = Math.floor(purchases * TAX_RATE);
    taxStandard = Math.max(0, salesTax - purchaseTax);
  }

  document.getElementById('resUnder20').textContent = formatYen(taxUnder20);
  document.getElementById('resSimplified').textContent = formatYen(taxSimplified);

  const rowStandard = document.getElementById('rowStandard');
  if (taxStandard !== null) {
    document.getElementById('resStandard').textContent = formatYen(taxStandard);
    rowStandard.style.display = '';
  } else {
    rowStandard.style.display = 'none';
  }

  // 差額表示: 簡易課税と本則課税のうち、2割特例より増える額が大きいものを基準に表示
  const diffSimplified = taxSimplified - taxUnder20;
  let diffMessages = [];

  if (diffSimplified > 0) {
    diffMessages.push(`簡易課税になると、納税額が <strong>${formatYen(diffSimplified)}</strong> 増える見込みです。`);
  } else if (diffSimplified < 0) {
    diffMessages.push(`簡易課税の方が、2割特例より <strong>${formatYen(-diffSimplified)}</strong> 納税額が少なくなる見込みです。`);
  } else {
    diffMessages.push('簡易課税と2割特例の納税額は同程度です。');
  }

  if (taxStandard !== null) {
    const diffStandard = taxStandard - taxUnder20;
    if (diffStandard > 0) {
      diffMessages.push(`本則課税になると、納税額が <strong>${formatYen(diffStandard)}</strong> 増える見込みです。`);
    } else if (diffStandard < 0) {
      diffMessages.push(`本則課税の方が、2割特例より <strong>${formatYen(-diffStandard)}</strong> 納税額が少なくなる見込みです。`);
    } else {
      diffMessages.push('本則課税と2割特例の納税額は同程度です。');
    }
  }

  document.getElementById('diffText').innerHTML = diffMessages.join('<br>');
  document.getElementById('result').classList.remove('hidden');
});

function formatYen(amount) {
  return amount.toLocaleString('ja-JP') + '円';
}
