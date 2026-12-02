// Rates include GST. Round each line to paise before adding it to the bill.
export function linePaise({ quantity, price }) {
  const thousandths = Math.round(Number(quantity) * 1000);
  const ratePaise = Math.round(Number(price) * 100);
  return Math.round(thousandths * ratePaise / 1000);
}

export function billTotals(items) {
  const total = items.reduce((sum, item) => sum + linePaise(item), 0);
  const taxable = Math.round(total * 100 / 118);
  const tax = total - taxable;
  const cgst = Math.floor(tax / 2);
  return { total, taxable, cgst, sgst: tax - cgst };
}

const format = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (paise) => format.format(paise / 100);

const small = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const scales = [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"], [100, "Hundred"]];

function words(value) {
  if (value < 20) return small[value];
  if (value < 100) return tens[Math.floor(value / 10)] + (value % 10 ? " " + small[value % 10] : "");
  const [scale, name] = scales.find(([size]) => value >= size);
  const remainder = value % scale;
  return words(Math.floor(value / scale)) + " " + name + (remainder ? " " + words(remainder) : "");
}

export function amountInWords(total) {
  const rupees = Math.floor(total / 100);
  const paise = total % 100;
  return words(rupees) + (rupees === 1 ? " Rupee" : " Rupees")
    + (paise ? " and " + words(paise) + (paise === 1 ? " Paisa" : " Paise") : "") + " Only";
}
