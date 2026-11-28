"use strict";

const screens = ["hom-nay", "bai-hoc", "phan-hoi"];
const byId = (id) => document.getElementById(id);
const exercise = byId("exercise");
let selectedChoice;

byId("sample-hanzi").textContent = lesson.sample.hanzi;
byId("sample-pinyin").textContent = lesson.sample.pinyin;
byId("sample-meaning").textContent = lesson.sample.meaning;
byId("question").textContent = lesson.question;

for (const choice of lesson.choices) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "answer";
  input.value = choice.id;
  input.required = true;
  const phrase = document.createElement("span");
  phrase.lang = "zh-Hans";
  phrase.textContent = choice.text;
  label.append(input, phrase);
  byId("choices").append(label);
}

function render() {
  let screen = location.hash.slice(1);
  if (screen === "phan-hoi" && !selectedChoice) {
    location.replace("#bai-hoc");
    return;
  }
  if (!screens.includes(screen)) screen = "hom-nay";
  for (const id of screens) byId(id).hidden = id !== screen;
  if (screens.includes(location.hash.slice(1))) byId(screen).querySelector("h1").focus();
}

document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  byId("main").focus();
});

byId("start").addEventListener("click", () => { location.hash = "bai-hoc"; });
byId("retry").addEventListener("click", () => {
  exercise.reset();
  for (const hint of byId("bai-hoc").querySelectorAll("details")) hint.open = false;
  location.hash = "bai-hoc";
});
exercise.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = new FormData(exercise).get("answer");
  selectedChoice = lesson.choices.find((choice) => choice.id === id);
  if (!selectedChoice) return;
  const correct = lesson.choices.find((choice) => choice.id === lesson.answerId);
  byId("result").textContent = id === correct.id ? "Bạn gọi đúng món!" : "Thử lại câu gọi món";
  byId("explanation").textContent = selectedChoice.feedback;
  byId("correct-answer").textContent = correct.text;
  byId("correct-pinyin").textContent = lesson.answerPinyin;
  location.hash = "phan-hoi";
});
window.addEventListener("hashchange", render);
render();
