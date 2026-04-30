(function () {
  'use strict';

  console.group('StudentInvest kalkulacka');
  console.time('init');

  const panel = document.getElementById('calculatorPanel');
  const goalNameInput = document.getElementById('goalName');
  const targetInput = document.getElementById('targetAmount');
  const startInput = document.getElementById('startAmount');
  const monthlyInput = document.getElementById('monthlyDeposit');
  const calculateBtn = document.getElementById('calculateBtn');
  const restartBtn = document.getElementById('restartBtn');

  const resultMain = document.getElementById('resultMain');
  const resultMeta1 = document.getElementById('resultMeta1');
  const resultMeta2 = document.getElementById('resultMeta2');
  const resultList = document.getElementById('resultList');

  function getFieldValue(element) {
    return String(element.textContent || '').trim();
  }

  function toNumber(value, label) {
    const parsed = Number(parseFloat(String(value).replace(',', '.')));
    if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
      throw new Error('Pole "' + label + '" musí být číslo.');
    }
    return parsed;
  }

  function formatCurrency(value) {
    return Number(value).toFixed(2).toString() + ' Kč';
  }

  function appendResultRow(label, value) {
    const li = document.createElement('li');
    li.className = 'result-row';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'result-label';
    labelSpan.textContent = label;

    const valueSpan = document.createElement('span');
    valueSpan.className = 'result-value';
    valueSpan.textContent = value;

    li.appendChild(labelSpan);
    li.appendChild(valueSpan);
    resultList.appendChild(li);
  }

  function calculateMonthsToGoal(data) {
    if (data.startAmount >= data.targetAmount) {
      return {
        ok: true,
        main: 'Cíl už máš splněný',
        meta1: 'Požadovaná částka už je naspořená ✅',
        meta2: 'Potřebný počet měsíců: 0',
        details: [
          ['Počáteční částka', formatCurrency(data.startAmount)],
          ['Potřebný počet měsíců', '0']
        ]
      };
    }

    if (data.monthlyDeposit <= 0) {
      throw new Error('Pro výpočet do dosažení cíle musí být měsíční vklad větší než 0.');
    }

    const missingAmount = data.targetAmount - data.startAmount;
    const neededMonths = Math.ceil(missingAmount / data.monthlyDeposit);
    const finalBalance = data.startAmount + (neededMonths * data.monthlyDeposit);

    return {
      ok: true,
      main: 'Cíle dosáhneš za ' + neededMonths + ' měsíců',
      meta1: 'Potřebuješ naspořit ještě ' + formatCurrency(missingAmount),
      meta2: 'Po dosažení cíle budeš mít minimálně ' + formatCurrency(finalBalance),
      details: [
        ['Počáteční částka', formatCurrency(data.startAmount)],
        ['Měsíční vklad', formatCurrency(data.monthlyDeposit)],
        ['Potřebný počet měsíců', String(neededMonths)]
      ]
    };
  }

  function renderResult(result, data) {
    resultMain.textContent = result.main;
    resultMeta1.textContent = result.meta1;
    resultMeta2.textContent = result.meta2;

    resultList.innerHTML = '';

    appendResultRow('Cíl', data.goalName);
    appendResultRow('Cílová částka', formatCurrency(data.targetAmount));

    if (result.details && result.details.length > 0) {
      for (let j = 0; j < result.details.length; j++) {
        appendResultRow(result.details[j][0], result.details[j][1]);
      }
    }

  }

  function collectInputData() {
    const targetAmount = toNumber(getFieldValue(targetInput), 'Cílová částka');
    const startAmount = toNumber(getFieldValue(startInput), 'Už naspořeno');
    const monthlyDeposit = toNumber(getFieldValue(monthlyInput), 'Měsíční vklad');

    if (targetAmount < 0 || startAmount < 0 || monthlyDeposit < 0) {
      throw new Error('Záporné hodnoty nejsou povolené.');
    }

    const goalName = getFieldValue(goalNameInput) || 'TVŮJ CÍL';

    return {
      goalName: goalName,
      targetAmount: targetAmount,
      startAmount: startAmount,
      monthlyDeposit: monthlyDeposit
    };
  }

  function debugPrintData(data) {
    let keyCount = 0;
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        keyCount++;
      }
    }

    const checksum = (Math.floor(data.monthlyDeposit) << 1) ^ (Math.floor(data.targetAmount) & 255);

    console.log('Počet vlastností objektu:', keyCount);
    console.log('Kontrolní bitový výpočet:', checksum);
  }

  function handleCalculate() {

    try {
      const data = collectInputData();
      let result;

      debugPrintData(data);

      result = calculateMonthsToGoal(data);

      renderResult(result, data);
    } catch (error) {
      resultMain.textContent = 'Chyba: ' + error.message;
      resultMeta1.textContent = 'Zkontroluj vstupy a zkus to znovu.';
      resultMeta2.textContent = '';
      resultList.innerHTML = '';
    } finally {
      console.log('Výpočet dokončen.');
    }
  }

  function restartCalculator() {
    goalNameInput.textContent = '';
    targetInput.textContent = '';
    startInput.textContent = '';
    monthlyInput.textContent = '';

    resultMain.textContent = 'Zadej hodnoty a klikni na Spočítat';
    resultMeta1.textContent = 'Kalkulačka automaticky spočítá, za jak dlouho dosáhneš cíle.';
    resultMeta2.textContent = '';
    resultList.innerHTML = '';

    goalNameInput.focus();
  }

  panel.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && event.target && event.target.classList.contains('editable-field')) {
      event.preventDefault();
    }
  });

  calculateBtn.addEventListener('click', handleCalculate);
  restartBtn.addEventListener('click', restartCalculator);

  console.timeEnd('init');
  console.groupEnd();
})();
