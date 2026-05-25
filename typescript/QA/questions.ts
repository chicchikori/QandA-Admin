import { Device } from "../device.js";
import { DisplayQ } from "../displayQ.js";
import { QAMenu } from "./menu.js";

export class Question {
  readonly qnum: number;
  readonly uuid: string;
  private _text: string;
  readonly created_date: Date;
  private _updated_date: Date;
  private _score: number;
  private _answer: Answer;
  private _reaction: Reaction;
  private _is_answered: boolean;
  private _json: string;
  private is_you: boolean = false;
  private status: string = "";
  constructor(data: {
    qnum: number;
    uuid: string;
    text: string;
    created_date: Date;
    score: number;
    reaction: Reaction;
    answer: Answer;
    updated_date: Date;
    is_answered: boolean;
    json: string;
    status: string;
    is_you: boolean;
  }) {
    this.qnum = data.qnum;
    this.uuid = data.uuid;
    this.created_date = data.created_date;
    this._text = data.text;
    this._score = data.score;
    this._answer = data.answer;
    this._reaction = data.reaction;
    this._updated_date = data.updated_date;
    this._is_answered = data.is_answered;
    this._json = data.json;
    this.status = data.status;
    this.is_you = data.is_you;
  }

  static parse(json: any, answer: Answer): Question {
    const qnum: number = json["meta"]["qnum"];
    const isanswered: boolean = json["meta"]["is_answered"];
    const score: number = json["meta"]["score"];
    const reaction: Reaction = json["meta"]["reaction"];
    const uuid = json["question"]["uuid"];
    const created_date = new Date(json["question"]["created_at"]);
    const updated_date = new Date(json["question"]["updated_at"]);
    const text = json["question"]["text"];
    const status = json["meta"]["status"];
    const jsonStr = JSON.stringify(json);
    const is_you = json["question"]["is_you"];
    return new Question({
      is_answered: isanswered,
      qnum: qnum,
      uuid: uuid,
      text: text,
      created_date: created_date,
      score: score,
      reaction: reaction,
      answer: answer,
      updated_date: updated_date,
      json: jsonStr,
      status: status,
      is_you: is_you,
    });
  }

  isSameJson(json: any) {
    return this._json === JSON.stringify(json);
  }

  get Answer() {
    return this._answer;
  }

  get Score() {
    return this._score;
  }

  set Score(score: number) {
    this._score = score;
  }

  get UpdateDate() {
    return this._updated_date;
  }

  set UpdateDate(date: Date) {
    if (!this._updated_date || date > this._updated_date) {
      this._updated_date = date;
    }
  }

  get Text() {
    return this._text;
  }

  set Text(text: string) {
    this._text = text;
  }

  get reaction() {
    return this._reaction;
  }

  set reaction(reaction: Reaction) {
    this._reaction = reaction;
  }

  set Answer(answer: Answer) {
    this._answer = answer;
  }

  get is_answered() {
    return this._is_answered;
  }

  set is_answered(answered: boolean) {
    this._is_answered = answered;
  }

  get isYou() {
    return this.is_you;
  }

  get Status() {
    return this.status;
  }

  set Status(status: string) {
    this.status = status;
  }
}
export class DisplayQuetion extends DisplayQ {
  voteIconDivg: HTMLDivElement;
  private numDiv: HTMLDivElement;
  voteIconDivb: HTMLDivElement;
  private q: HTMLDivElement;
  private qtext: HTMLElement;
  private qtime: HTMLDivElement;
  private atime: HTMLDivElement;
  private editing: boolean = false;
  private onVoteCallback: () => void;
  private onDeleteCallback: () => void;
  constructor(
    question: Question,
    onVoteCallback: () => void,
    onDeleteCallback: () => void,
  ) {
    super(question);
    this.numDiv = document.createElement("div");
    this.voteIconDivg = document.createElement("div");
    this.voteIconDivb = document.createElement("div");
    // this._qaBoxDiv = document.createElement("div");
    this.q = document.createElement("div");
    this.qtext = document.createElement("text");
    this.qtime = document.createElement("div");
    this.atime = document.createElement("div");
    this.createList();
    this.onVoteCallback = onVoteCallback;
    this.onDeleteCallback = onDeleteCallback;
    new QAMenu(
      this.QaBoxDiv,
      this.Question.isYou && this.Question.Status === "pending",
      this,
    );
    setInterval(() => {
      this.updatetime();
    }, 1000);
  }

  private vote(reaction: Reaction) {
    switch (reaction) {
      case -1:
        this.voteIconDivb.classList.add("checked");
        this.voteIconDivg.classList.remove("checked");
        this.Question.reaction = -1;
        break;
      case 0:
        this.voteIconDivb.classList.remove("checked");
        this.voteIconDivg.classList.remove("checked");
        this.Question.reaction = 0;
        break;
      case 1:
        this.voteIconDivg.classList.add("checked");
        this.voteIconDivb.classList.remove("checked");
        this.Question.reaction = 1;
        break;
    }
    this.onVoteCallback?.();
  }

  async delete() {
    const device_hash = await Device.getDeviceHash();

    const res = await fetch("/api/delete/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        device_hash: device_hash,
        question_uuid: this.Question.uuid,
      }),
    });

    if (!res.ok) {
      alert("何かがおかしい様です。");
      return;
    }
    const resText = await res.text();
    if (resText === "0") {
      alert("公開済みの質問は削除できません。");
      return;
    }
    this.onDeleteCallback?.();
  }

  private clickReaction(reaction: Reaction) {
    const index = reaction;
    switch (this.Question.reaction) {
      case -1 * index:
        this.numDiv.innerHTML = `<text>${(this.Question.Score += 2 * index)}</text>`;
        this.vote(index);
        break;
      case 0:
        this.numDiv.innerHTML = `<text>${(this.Question.Score += 1 * index)}</text>`;
        this.vote(index);
        break;
      case 1 * index:
        this.numDiv.innerHTML = `<text>${(this.Question.Score -= 1 * index)}</text>`;
        this.vote(0);
    }
    this.react(index);
  }

  createList() {
    this.QaBoxDiv.classList.add("qabox");
    const menuDiv = document.createElement("div");
    menuDiv.classList.add("menu");

    const menuList = document.createElement("div");
    menuList.classList.add("menuList");

    menuList.innerHTML = '<img src="/icon/menu.svg" alt="MENU">';

    menuDiv.appendChild(menuList);

    const statusDiv = document.createElement("div");

    if (this.Question.isYou) {
      const statusText =
        (this.Question.Status === "pending" ? "公開待ち" : "公開中") +
        "（あなたの質問）";

      statusDiv.innerText = statusText;
    }
    statusDiv.classList.add("status");

    menuDiv.appendChild(statusDiv);

    const voteDiv = document.createElement("div");
    voteDiv.classList.add("vote");

    this.voteIconDivg.innerHTML = '<img src="/icon/tu.svg" alt="GOOD">';
    this.voteIconDivg.classList.add("voteicon");
    if (this.Question.reaction === 1) {
      this.voteIconDivg.classList.add("checked");
    }

    this.voteIconDivg.addEventListener("click", () => {
      this.clickReaction(1);
    });

    this.numDiv.innerHTML = `<text>${this.Question.Score}</text>`;

    this.voteIconDivb.innerHTML = '<img src="/icon/td.svg" alt="BAD">';
    this.voteIconDivb.classList.add("voteicon");
    if (this.Question.reaction === -1) {
      this.voteIconDivb.classList.add("checked");
    }
    this.voteIconDivb.addEventListener("click", () => {
      this.clickReaction(-1);
    });

    voteDiv.appendChild(this.voteIconDivg);
    voteDiv.appendChild(this.numDiv);
    voteDiv.appendChild(this.voteIconDivb);

    menuDiv.appendChild(voteDiv);

    this.QaBoxDiv.appendChild(menuDiv);

    this.q = document.createElement("div");
    this.q.classList.add("content", "question");
    this.q.innerHTML = `<text>Q:</text>`;
    this.qtext.innerText = this.Question.Text;
    // this.qtext.setAttribute("id", "qtext");

    this.q.appendChild(this.qtext);

    this.QaBoxDiv.appendChild(this.q);

    this.qtime.classList.add("time");

    this.QaBoxDiv.appendChild(this.qtime);

    const sp = document.createElement("div");
    sp.classList.add("separator");

    this.QaBoxDiv.appendChild(sp);

    const a = document.createElement("div");
    a.classList.add("content", "answer");
    a.innerHTML = `
                    <text>A:</text>
                    <text>${this.Question.Answer.Text}</text>`;

    this.QaBoxDiv.appendChild(a);

    this.atime.classList.add("time");
    this.updatetime();

    this.QaBoxDiv.appendChild(this.atime);
  }

  update() {
    this.updatetime();
  }

  updatetime() {
    this.qtime.innerHTML = `<text>${this.timeAgo(this.Question.UpdateDate)}</text>`;

    this.atime.innerHTML = `<text>${this.Question.is_answered ? this.timeAgo(this.Question.Answer.UpdateDate) : ""}</text>`;
  }

  private timeAgo(date: Date): string {
    const now = new Date();
    const diff = (now.getTime() - date.getTime()) / 1000; // 秒

    if (diff < 60) {
      return `${Math.floor(diff)}秒前`;
    }

    if (diff < 3600) {
      return `${Math.floor(diff / 60)}分前`;
    }

    if (diff < 86400) {
      return `${Math.floor(diff / 3600)}時間前`;
    }

    if (diff < 2592000) {
      // 30日
      return `${Math.floor(diff / 86400)}日前`;
    }

    if (diff < 31536000) {
      // 1年
      return `${Math.floor(diff / 2592000)}ヶ月前`;
    }

    return `${Math.floor(diff / 31536000)}年前`;
  }

  async react(reaction: Reaction) {
    const device_hash = await Device.getDeviceHash();

    await fetch("/api/reaction/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        device_hash: device_hash,
        reaction: reaction,
        question_uuid: this.Question.uuid,
      }),
    });
  }

  edit() {
    if (this.editing) {
      return;
    }
    this.editing = true;
    const textarea = document.createElement("textarea");

    // テキスト
    textarea.value = this.qtext.textContent || "";

    // クラスコピー
    textarea.className = this.qtext.className;

    // idコピー
    textarea.id = "editor";

    textarea.rows = 1;

    this.qtext.replaceWith(textarea);

    textarea.addEventListener("input", () =>
      this.auto_form_ta_height(textarea),
    );

    const edit = document.createElement("div");

    // テキスト
    edit.innerHTML = "<img src='/icon/edit.svg' alt=EDIT>";

    // クラスコピー
    edit.className = this.qtext.className;

    this.q.firstElementChild?.replaceWith(edit);
    edit.classList.add("editBtn");
    this.auto_form_ta_height(textarea);
    edit.addEventListener("click", () => {
      const content = textarea.value;
      this.Question.Text = content;
      this.qtext = document.createElement("text");
      this.qtext.innerText = textarea.value;
      textarea.replaceWith(this.qtext);

      let text = document.createElement("text");
      text.innerText = "Q:";
      edit.replaceWith(text);
      this.editing = false;
      this.sendEdit(content);
    });
  }
  private auto_form_ta_height(element: HTMLTextAreaElement) {
    element.style.height = "5px";
    element.style.height = element.scrollHeight + "px";
  }

  private async sendEdit(content: string) {
    const device_hash = await Device.getDeviceHash();

    await fetch("/api/edit/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        device_hash: device_hash,
        content: content,
        question_uuid: this.Question.uuid,
      }),
    });
  }
}

export class Answer {
  readonly uuid: string;
  private _text: string;
  readonly created_date: Date;
  private _updated_date: Date;
  private _json: string;

  constructor(data: {
    uuid: string;
    text: string;
    created_date: Date;
    updated_date: Date;
    json: string;
  }) {
    this.uuid = data.uuid;
    this.created_date = data.created_date;
    this._text = data.text;
    this._updated_date = data.updated_date;
    this._json = data.json;
  }

  static parse(json: any): Answer {
    const uuid: string = json["uuid"];
    const text: string = json["text"];
    const created_date: Date = new Date(json["created_at"]);
    const updated_date: Date = new Date(json["updated_at"]);
    const jsonString: string = JSON.stringify(json);
    return new Answer({
      uuid: uuid,
      text: text,
      created_date: created_date,
      updated_date: updated_date,
      json: jsonString,
    });
  }

  isSameJson(json: any) {
    return this._json === JSON.stringify(json);
  }

  get Text() {
    return this._text;
  }

  get UpdateDate() {
    return this._updated_date;
  }

  set UpdateDate(date: Date) {
    if (!this._updated_date || date > this._updated_date) {
      this._updated_date = date;
    }
  }
}

export interface Sequence {
  sequence: "popular" | "recent";
  sortAnswered: boolean;
}

export type Reaction = 1 | 0 | -1; // 1 for Good, 0 for no vote, -1 for Bad
export class QAManager {
  private fetchingPromise: Promise<boolean> | undefined;
  private questionMap: Map<string, DisplayQuetion> = new Map();
  private yourQuestionSet: Set<string> = new Set();

  private orderPopular: HTMLElement;
  private orderRecent: HTMLElement;
  private sequence: Sequence = { sequence: "popular", sortAnswered: false };
  readonly listDiv: HTMLDivElement;
  private yourQuestion: HTMLElement;
  private questionnum: HTMLElement;
  constructor() {
    this.questionnum = document.querySelector(".count>text") as HTMLElement;
    localStorage.setItem("lastJson", "");
    const localseq = localStorage.getItem("sequence");
    if (localseq === "popular" || localseq === "recent") {
      this.sequence.sequence = localseq;
    } else {
      this.sequence.sequence = "popular";
      localStorage.setItem("sequence", this.sequence.sequence);
    }

    const localyou = localStorage.getItem("sortedByYou");
    if (localyou === "true" || localyou === "false") {
      this.sequence.sortAnswered = localyou === "true";
    } else {
      this.sequence.sortAnswered = false;
      localStorage.setItem(
        "sortedByYou",
        this.sequence.sortAnswered ? "true" : "false",
      );
    }

    this.listDiv = document.querySelector(".listView") as HTMLDivElement;
    this.orderPopular = document.querySelector("#orderPopular") as HTMLElement;

    this.orderRecent = document.querySelector("#orderRecent") as HTMLElement;

    this.yourQuestion = document.querySelector("#yourQ") as HTMLElement;

    this.orderSelect();

    this.orderPopular.addEventListener("click", () => {
      this.sequence.sequence = "popular";
      this.orderSelect();
    });
    this.orderRecent.addEventListener("click", () => {
      this.sequence.sequence = "recent";
      this.orderSelect();
    });

    this.yourQuestion.addEventListener("click", () => {
      this.yourQuestion.classList.toggle("select");
      this.sequence.sortAnswered =
        this.yourQuestion.classList.contains("select");
      this.sort();
    });
    setInterval(async () => {
      await this.fetchQuestions();
    }, 5000);
  }

  private orderSelect() {
    switch (this.sequence.sequence) {
      case "popular":
        this.orderPopular.classList.add("select");
        this.orderRecent.classList.remove("select");
        break;
      case "recent":
        this.orderPopular.classList.remove("select");
        this.orderRecent.classList.add("select");
        break;
    }
    if (this.sequence.sortAnswered) {
      this.yourQuestion.classList.add("select");
    } else {
      this.yourQuestion.classList.remove("select");
    }
    localStorage.setItem("sequence", this.sequence.sequence);
    localStorage.setItem(
      "sortedByYou",
      this.sequence.sortAnswered ? "true" : "false",
    );
    this.sort();
  }

  static async init(): Promise<QAManager> {
    const manager = new QAManager();
    await manager.fetchQuestions();
    return manager;
  }

  add(question: DisplayQuetion) {
    this.questionMap.set(question.Question.uuid, question);
    this.yourQuestionSet.add(question.Question.uuid);
    this.sort();
  }

  get qaList() {
    return this.questionMap;
  }

  async fetchQuestions() {
    if (this.fetchingPromise) return this.fetchingPromise;

    this.fetchingPromise = (async () => {
      const json = await this.fetchJson();
      const localJson = localStorage.getItem("lastJson");
      if (localJson === JSON.stringify(json) && localJson !== "") {
        this.fetchingPromise = undefined;
        return true;
      }
      if (json[0] == "error") {
        this.fetchingPromise = undefined;
        return true;
      }
      const newUuids = new Set<string>();

      json.forEach((q: any) => {
        const uuid = q["question"]["uuid"];
        if (!uuid) return;

        newUuids.add(uuid);

        const temp = this.questionMap.get(uuid);
        if (temp === undefined || !temp.Question.isSameJson(q)) {
          const answer = Answer.parse(q["answer"]);
          const question = Question.parse(q, answer);
          this.questionMap.set(
            question.uuid,
            new DisplayQuetion(
              question,
              () => this.sort(),
              () => this.delete(question.uuid),
            ),
          );
          if (question.isYou) {
            this.yourQuestionSet.add(question.uuid);
          }
        }
      });

      for (const uuid of this.questionMap.keys()) {
        if (!newUuids.has(uuid)) {
          this.questionMap.delete(uuid);
        }
      }
      localStorage.setItem("lastJson", JSON.stringify(json));
      this.fetchingPromise = undefined;
      this.sort();
      return false;
    })();

    return this.fetchingPromise;
  }

  private async fetchJson() {
    try {
      const device_hash = await Device.getDeviceHash();

      const res = await fetch("/api/questions/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          device_hash: device_hash,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();

      if (!Array.isArray(json)) {
        throw new Error("Invalid response format");
      }

      return json;
    } catch (err) {
      console.error("fetch error:", err);
      return ["error"];
    }
  }

  delete(uuid: string) {
    this.questionMap.delete(uuid);
    this.sort();
    localStorage.setItem("lastJson", "");
  }

  sort() {
    console.log(this.sequence.sequence);
    this.questionnum.innerText = this.questionMap.size.toString();
    const entries = [...this.questionMap.entries()];
    switch (this.sequence.sequence) {
      case "popular":
        entries.sort((a, b) => {
          return b[1].Question.Score - a[1].Question.Score;
        });
        this.questionMap = new Map(entries);
        break;
      case "recent":
        entries.sort((a, b) => {
          return (
            b[1].Question.UpdateDate.getTime() -
            a[1].Question.UpdateDate.getTime()
          );
        });
        this.questionMap = new Map(entries);
        break;
    }
    this.listquestion(this.listDiv, this.questionMap);
  }
  private listquestion(
    div: HTMLDivElement,
    questionMap: Map<string, DisplayQuetion>,
  ) {
    div.innerHTML = "";
    questionMap.forEach((q) => {
      if (this.sequence.sortAnswered) {
        if (this.yourQuestionSet.has(q.Question.uuid)) {
          div.appendChild(q.QaBoxDiv);
        }
      } else {
        div.appendChild(q.QaBoxDiv);
      }
    });
  }
}
