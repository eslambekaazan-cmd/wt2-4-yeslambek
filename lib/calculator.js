export function calculateDeposit({ initialAmount, monthlyTopUp, annualRate, months, capitalization }) {
  const monthlyRate = annualRate / 12 / 100;

  let balance = initialAmount;
  let principal = initialAmount;
  let accruedInterest = 0;
  const schedule = [];

  for (let month = 1; month <= months; month++) {
    let interest;

    if (capitalization === 'monthly') {
      interest = balance * monthlyRate;
      balance += interest;
    } else {
      interest = principal * monthlyRate;
      accruedInterest += interest;
    }

    balance += monthlyTopUp;
    principal += monthlyTopUp;

    schedule.push({
      month,
      interest,
      balance: capitalization === 'monthly' ? balance : principal + accruedInterest
    });
  }

  const finalBalance = capitalization === 'monthly' ? balance : principal + accruedInterest;
  const totalContributed = initialAmount + monthlyTopUp * months;
  const interestEarned = finalBalance - totalContributed;

  return { finalBalance, totalContributed, interestEarned, schedule };
}