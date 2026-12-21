const $ = id => document.getElementById(id)
const funds = ['1', '2', '3'].map(n => n.repeat(40))

function transfer(recipient, amount) {
  const units = BigInt(amount) * 1_000_000n
  return '0xa9059cbb'
    + recipient.padStart(64, '0')
    + units.toString(16).padStart(64, '0')
}

$('review').onclick = () => {
  const amount = $('amount').value
  if (!/^[1-9]\d{0,11}$/.test(amount)) return
  const index = $('recipient').selectedIndex
  $('data').textContent = transfer(funds[index], amount)
  $('to').textContent = 'To ' + $('recipient').value
  $('value').textContent = amount + ' USDC'
  $('empty').hidden = true
  document.querySelector('article').hidden = false
}
