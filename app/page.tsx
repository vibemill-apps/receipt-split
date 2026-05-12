"use client";

import { useState, useRef, useEffect } from "react";
import { sampleReceipts } from "@/lib/data";

type Person = string;
type Item = {
  name: string;
  price: number;
  assignedTo: Person[];
};

type Settlement = {
  from: Person;
  to: Person;
  amount: number;
};

export default function Home() {
  const [receiptText, setReceiptText] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [people, setPeople] = useState<Person[]>(["Alice", "Bob", "Charlie"]);
  const [newPerson, setNewPerson] = useState("");
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse receipt text into items (simple line-by-line heuristic)
  const parseReceipt = () => {
    const lines = receiptText.split("\n").filter((l) => l.trim());
    const parsed: Item[] = [];
    for (const line of lines) {
      // Try to find a price at the end
      const match = line.match(/^(.+?)\s+([\d.]+)$/);
      if (match) {
        const name = match[1].trim();
        const price = parseFloat(match[2]);
        if (!isNaN(price) && name.length > 0) {
          parsed.push({ name, price, assignedTo: [] });
        }
      }
    }
    setItems(parsed);
    setSettlements([]);
  };

  // Assign item to a person (toggle)
  const toggleAssign = (itemIndex: number, person: Person) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[itemIndex] };
      const idx = item.assignedTo.indexOf(person);
      if (idx >= 0) {
        item.assignedTo = item.assignedTo.filter((p) => p !== person);
      } else {
        item.assignedTo = [...item.assignedTo, person];
      }
      updated[itemIndex] = item;
      return updated;
    });
    setSettlements([]);
  };

  // Compute settlements
  const computeSettlements = () => {
    const balance: Record<Person, number> = {};
    people.forEach((p) => (balance[p] = 0));

    for (const item of items) {
      if (item.assignedTo.length === 0) continue;
      const share = item.price / item.assignedTo.length;
      for (const person of item.assignedTo) {
        balance[person] += share;
      }
    }

    // Simple debt algorithm
    const debt: Settlement[] = [];
    const pos: { person: Person; amount: number }[] = [];
    const neg: { person: Person; amount: number }[] = [];

    for (const [person, bal] of Object.entries(balance)) {
      if (bal > 0) pos.push({ person, amount: bal });
      else if (bal < 0) neg.push({ person, amount: -bal });
    }

    // Sort descending
    pos.sort((a, b) => b.amount - a.amount);
    neg.sort((a, b) => b.amount - a.amount);

    let i = 0,
      j = 0;
    while (i < pos.length && j < neg.length) {
      const min = Math.min(pos[i].amount, neg[j].amount);
      if (min > 0.01) {
        debt.push({
          from: neg[j].person,
          to: pos[i].person,
          amount: Math.round(min * 100) / 100,
        });
      }
      pos[i].amount -= min;
      neg[j].amount -= min;
      if (pos[i].amount < 0.01) i++;
      if (neg[j].amount < 0.01) j++;
    }

    setSettlements(debt);
  };

  // Add a person
  const addPerson = () => {
    const name = newPerson.trim();
    if (name && !people.includes(name)) {
      setPeople([...people, name]);
      setNewPerson("");
    }
  };

  // Copy settlement text
  const copySettlements = () => {
    const text = settlements
      .map((s) => `${s.from} owes ${s.to}: $${s.amount.toFixed(2)}`)
      .join("\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Load sample receipt
  const loadSample = (idx: number) => {
    const sample = sampleReceipts[idx];
    setReceiptText(sample.text);
    setItems([]);
    setSettlements([]);
    // also set people if sample provides
    if (sample.people) setPeople(sample.people);
  };

  // Simulate OCR from image (just placeholder)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // In a real app, we'd call OCR API. Here we just show a placeholder.
    setReceiptText("// OCR would extract text here\nItem 1 10.50\nItem 2 5.00");
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4 font-sans">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            📸 SplitEase
          </h1>
          <p className="text-gray-600 mt-1">
            Upload a receipt photo, parse items, assign to friends, and get a settlement summary.
          </p>
        </div>

        {/* Upload area */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
            >
              Upload Receipt Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
            <span className="text-gray-400 text-sm">or paste receipt text below</span>
          </div>

          <textarea
            className="w-full border border-gray-300 rounded-lg p-3 font-mono text-sm resize-y"
            rows={6}
            placeholder={`Paste receipt text here...\ne.g.\nPasta 12.50\nSalad 8.00\nWine 15.00`}
            value={receiptText}
            onChange={(e) => setReceiptText(e.target.value)}
          />

          <div className="flex gap-2 mt-3">
            <button
              onClick={parseReceipt}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
            >
              Parse Items
            </button>
            <button
              onClick={() => loadSample(0)}
              className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Load Sample 1
            </button>
            <button
              onClick={() => loadSample(1)}
              className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Load Sample 2
            </button>
          </div>
        </div>

        {/* People */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Friends</h2>
          <div className="flex flex-wrap gap-2 mb-3">
            {people.map((p) => (
              <span
                key={p}
                className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium"
              >
                {p}
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1"
              placeholder="Add a friend"
              value={newPerson}
              onChange={(e) => setNewPerson(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addPerson()}
            />
            <button
              onClick={addPerson}
              className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm"
            >
              Add
            </button>
          </div>
        </div>

        {/* Items */}
        {items.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Items</h2>
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between border-b border-gray-100 pb-2"
                >
                  <div className="flex-1">
                    <span className="font-medium text-gray-800">{item.name}</span>
                    <span className="text-gray-500 ml-2">${item.price.toFixed(2)}</span>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    {people.map((p) => (
                      <button
                        key={p}
                        onClick={() => toggleAssign(idx, p)}
                        className={`px-2 py-1 rounded text-xs font-medium transition ${
                          item.assignedTo.includes(p)
                            ? "bg-green-200 text-green-800"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={computeSettlements}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
            >
              Compute Settlements
            </button>
          </div>
        )}

        {/* Settlements */}
        {settlements.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-800">Settlement Summary</h2>
              <button
                onClick={copySettlements}
                className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm flex items-center gap-1"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <ul className="space-y-1">
              {settlements.map((s, idx) => (
                <li key={idx} className="text-gray-700">
                  <span className="font-medium">{s.from}</span> owes{" "}
                  <span className="font-medium">{s.to}</span>:{" "}
                  <span className="font-mono">${s.amount.toFixed(2)}</span>
                </li>
              ))}
            </ul>
            {settlements.length === 0 && (
              <p className="text-gray-500 text-sm">Everyone is settled up!</p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
// recheck this
