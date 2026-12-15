"use strict";

const products = [...document.querySelectorAll("#products article")];
const query = document.querySelector("#query");
const category = document.querySelector("#category");
const results = document.querySelector("#results");
const cartStatus = document.querySelector("#cart-status");
const stepLabels = [...document.querySelectorAll("#steps li")];
const content = document.querySelector("#step-content");
const back = document.querySelector("#back");
const next = document.querySelector("#next");

const cart = new Map();
const messages = [
  "",
  "範例收件人：王小包｜配送方式：宅配｜地址：展示路 1 號（虛構）",
  "付款方式：模擬付款。按下按鈕即可進入完成畫面。",
  "結帳演示完成。本次操作只在此頁進行。"
];
let step = 0;

function filterProducts() {
  const keyword = query.value.trim().toLowerCase();
  let count = 0;
  for (const product of products) {
    const searchable = [...product.querySelectorAll(".kicker, h3, details p")]
      .map(element => element.textContent).join(" ").toLowerCase();
    const matchesCategory = !category.value || product.dataset.category === category.value;
    product.hidden = !matchesCategory || !searchable.includes(keyword);
    count += Number(!product.hidden);
  }
  results.textContent = count ? "符合條件的包款 " + count + " 件" : "查無符合條件的包款";
}

function renderCheckout() {
  stepLabels.forEach((label, index) => {
    if (index === step) label.setAttribute("aria-current", "step");
    else label.removeAttribute("aria-current");
  });

  const heading = document.createElement("h3");
  heading.textContent = stepLabels[step].textContent;
  content.replaceChildren(heading);

  if (step === 0 && cart.size) {
    const list = document.createElement("ul");
    for (const [name, quantity] of cart) {
      const item = document.createElement("li");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "減少一件";
      remove.setAttribute("aria-label", name + " 減少一件");
      remove.addEventListener("click", () => {
        if (quantity > 1) cart.set(name, quantity - 1);
        else cart.delete(name);
        renderCheckout();
        content.focus();
      });
      item.append(name + " × " + quantity + " ", remove);
      list.append(item);
    }
    content.append(list);
  } else {
    const paragraph = document.createElement("p");
    paragraph.textContent = messages[step] || "請先從商品區加入一件包款。";
    content.append(paragraph);
  }

  back.hidden = step === 0 || step === stepLabels.length - 1;
  next.disabled = step === 0 && cart.size === 0;
  next.textContent = ["填寫資料", "前往付款", "模擬付款", "重新演示"][step];
}

for (const product of products) {
  const button = product.querySelector("[data-add]");
  const name = product.querySelector("h3").textContent;
  button.addEventListener("click", () => {
    cart.set(name, (cart.get(name) ?? 0) + 1);
    step = 0;
    renderCheckout();
    cartStatus.textContent = name + " 已加入，現有 " + cart.get(name) + " 件。";
  });
  button.hidden = false;
}

query.addEventListener("input", filterProducts);
category.addEventListener("change", filterProducts);
back.addEventListener("click", () => {
  step -= 1;
  renderCheckout();
  content.focus();
});
next.addEventListener("click", () => {
  if (step === stepLabels.length - 1) {
    cart.clear();
    cartStatus.textContent = "";
    step = 0;
  } else {
    if (step === 2) {
      cart.clear();
      cartStatus.textContent = "";
    }
    step += 1;
  }
  renderCheckout();
  content.focus();
});

filterProducts();
renderCheckout();
document.querySelector("#filters").hidden = false;
document.querySelector("#checkout-controls").hidden = false;

