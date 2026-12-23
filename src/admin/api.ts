import { ADMIN_API, CATALOG_ADMIN_API } from "@/data/shop";

const KEY = "alessandro-studio-admin-token";

export const getToken = () => sessionStorage.getItem(KEY) || "";
export const setToken = (t: string) => (t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY));

export class AuthError extends Error {}

/** One call to an admin API. Throws AuthError when the session is gone, Error(code) otherwise. */
async function call<T>(url: string, action: string, payload: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token: getToken(), ...payload }),
  });
  let data: Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  if (res.status === 401 && data.error === "auth") {
    setToken("");
    throw new AuthError("auth");
  }
  if (!res.ok || !data.ok) throw new Error(String(data.error || res.status));
  return data as T;
}

export const adminCall = <T = Record<string, unknown>>(action: string, payload: Record<string, unknown> = {}) => call<T>(ADMIN_API, action, payload);
/** Sections, products, sizes and photos. */
export const catalogCall = <T = Record<string, unknown>>(action: string, payload: Record<string, unknown> = {}) => call<T>(CATALOG_ADMIN_API, action, payload);

/** Shrinks a photo to at most 1600 px on the long side and re-encodes it as JPEG (~200–400 KB). */
export async function preparePhoto(file: File): Promise<{ mime: string; data: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * scale));
  const h = Math.max(1, Math.round(bmp.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.85),
  );
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("read"));
    r.readAsDataURL(blob);
  });
  return { mime: "image/jpeg", data: dataUrl.slice(dataUrl.indexOf(",") + 1) };
}

export const ERRORS: Record<string, string> = {
  password: "Неверный пароль.",
  stock: "Неверное количество в наличии.",
  limited: "Слишком много попыток. Подождите 15 минут.",
  auth: "Сессия закончилась, войдите снова.",
  price: "Цена: число от 0 до 10000.",
  shipping: "Доставка: число от 0 до 10000.",
  email: "Неверный e-mail.",
  image: "Файл не похож на картинку или слишком большой.",
  too_many_images: "Не больше 8 фото на товар.",
  sizes: "Проверьте размеры: от 1 до 12 разных размеров, у каждого сантиметры (0,5–200) и цена (от 0,5 €).",
  category: "Эта рубрика удалена. Выберите другую.",
  category_exists: "Такая рубрика уже есть.",
  name: "Напишите название рубрики.",
  too_many: "Слишком много: уберите лишнее и попробуйте снова.",
  id: "Товар или рубрика не найдены. Обновите страницу.",
  incomplete: "Чтобы показать товар на сайте, сначала добавьте название и хотя бы одно фото.",
  last_photo: "Это последнее фото открытого товара. Добавьте другое или сначала скройте товар.",
  db: "Ошибка сервера, попробуйте ещё раз.",
};
export const errorText = (e: unknown) => {
  const code = e instanceof Error ? e.message : String(e);
  return ERRORS[code] || `Ошибка: ${code}`;
};
