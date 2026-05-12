export type SampleReceipt = {
  text: string;
  people?: string[];
};

export const sampleReceipts: SampleReceipt[] = [
  {
    text: `Pasta Carbonara 14.50
Caesar Salad 9.00
Tiramisu 7.50
Sparkling Water 3.00`,
    people: ["Alice", "Bob", "Charlie"],
  },
  {
    text: `Burger 12.00
Fries 4.50
Milkshake 5.50
Onion Rings 6.00`,
    people: ["Dave", "Eve", "Frank", "Grace"],
  },
];
// recheck this
// fix later
