import { Question } from "./QA/questions.js";
export class DisplayQ {
  private _qaBoxDiv: HTMLDivElement;
  private _question: Question;
  constructor(question: Question) {
    this._qaBoxDiv = document.createElement("div");
    this._question = question;
  }

  get QaBoxDiv() {
    return this._qaBoxDiv;
  }

  get Question() {
    return this._question;
  }

  update() {}

  delete() {}
}
