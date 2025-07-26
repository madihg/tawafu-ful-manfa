import { type User, type InsertUser, type PoemLine, type InsertPoemLine, type Translation, type InsertTranslation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getPoemLines(): Promise<PoemLine[]>;
  createPoemLine(poemLine: InsertPoemLine): Promise<PoemLine>;
  getTranslation(originalText: string): Promise<Translation | undefined>;
  createTranslation(translation: InsertTranslation): Promise<Translation>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private poemLines: Map<string, PoemLine>;
  private translations: Map<string, Translation>;

  constructor() {
    this.users = new Map();
    this.poemLines = new Map();
    this.translations = new Map();
    
    // Initialize with Shakespeare's Sonnet 18
    this.initializePoemLines();
  }

  private initializePoemLines() {
    const arabicPoemLines = [
      "دُخانُ الحرب أزرق",
      "بيضاءُ عظامُ البشَر",
      "تو فو*",
      "قرية يَصلُ إليها تو فو",
      "دَسكرةٌ فيها نارٌ تكادُ تنطفئ",
      "يَصلُ إليها عارفاً أنّ الكلمة",
      "مثل حصانه النافق، دون حَفنة من البَرسيم",
      "قد لا تبقى مُزهرةً بعدَ كلّ هذه النـَكبات!",
      "كم ساحة معركة",
      "مرّ بها تصفُرُ فيها الريح",
      "عظامُ الفارس فيها اختلطتْ",
      "بعظام حصَانه، والعشبُ سرعانَ ما أخفى البقيّة!",
      "نارٌ تتدفّأ عليها يَدان",
      "بينما الرأس يتدلّى والقلبُ حَطب",
      "هو الذي بدأ بالتـِّيه في العشرين",
      "لم يجد مكاناً يستقرّ فيه حتى النهاية.",
      "حيثما كان، كانت الحربُ وأوزارُها.",
      "ابنتهُ ماتت في مجاعة...",
      "ويُقالُ في الصين إنه كانَ يكتبُ كالآلهة!",
      "قرية أخرى يصلُ إليها تو فو",
      "يتصاعدُ منها دُخانُ المطابخ",
      "وينتظرُ الجياعُ على أبواب مَخبَز.",
      "وجوهُ الخبّازين المتصبّبة عرَقاً، مرايا",
      "تشهدُ على ضَراوة النيران.",
      "تو فو، أنت، أيها السيّد، يا سيّد المنفى."
    ];

    arabicPoemLines.forEach((text, index) => {
      const id = randomUUID();
      const poemLine: PoemLine = {
        id,
        text,
        lineNumber: index + 1,
      };
      this.poemLines.set(id, poemLine);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getPoemLines(): Promise<PoemLine[]> {
    return Array.from(this.poemLines.values()).sort((a, b) => a.lineNumber - b.lineNumber);
  }

  async createPoemLine(insertPoemLine: InsertPoemLine): Promise<PoemLine> {
    const id = randomUUID();
    const poemLine: PoemLine = { ...insertPoemLine, id };
    this.poemLines.set(id, poemLine);
    return poemLine;
  }

  async getTranslation(originalText: string): Promise<Translation | undefined> {
    return Array.from(this.translations.values()).find(
      (translation) => translation.originalText === originalText,
    );
  }

  async createTranslation(insertTranslation: InsertTranslation): Promise<Translation> {
    const id = randomUUID();
    const translation: Translation = { ...insertTranslation, id };
    this.translations.set(id, translation);
    return translation;
  }
}

export const storage = new MemStorage();
