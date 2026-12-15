import { expect, test } from "@playwright/test";

/**
 * Smoke test de las rutas públicas.
 *
 * Objetivo: que un deploy nunca deje la web principal en 500, vacía o con un
 * dominio viejo en sitemap/robots. No prueba lógica de negocio.
 */

const PUBLIC_ROUTES = [
  "/",
  "/programas",
  "/como-funciona",
  "/sobre-mi",
  "/suplementos",
  "/terminos",
  "/privacidad",
  "/aviso-de-salud",
  "/login",
  "/register",
];

test.describe("rutas públicas", () => {
  for (const path of PUBLIC_ROUTES) {
    test(`${path} responde 200 y muestra la marca`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `status de ${path}`).toBe(200);
      await expect(page.locator("body")).toContainText(/atletix/i);
    });
  }
});

test("la home tiene un solo h1 y el CTA principal va a registro", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Crear mi cuenta" }).first(),
  ).toHaveAttribute("href", "/register");
});

test("la home muestra FAQ y aviso de salud", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Preguntas frecuentes").first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: /aviso de salud/i }).first(),
  ).toHaveAttribute("href", "/aviso-de-salud");
});

test("sitemap apunta al dominio correcto", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("https://www.atletix.online");
  expect(body).not.toContain("atletix.app");
});

test("robots apunta al sitemap correcto", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("https://www.atletix.online/sitemap.xml");
});

test("login no se indexa", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/i,
  );
});

test("login tiene un solo h1 y permite mostrar la contraseña", async ({
  page,
}) => {
  // networkidle: espera a que React hidrate antes de clickear el toggle.
  await page.goto("/login", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toHaveCount(1);
  const password = page.locator("#password");
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Mostrar contraseña" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await expect(
    page.getByRole("button", { name: "Ocultar contraseña" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("login y register ofrecen ingreso con Google", async ({ page }) => {
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("button", { name: "Continuar con Google" }),
  ).toBeVisible();
  await page.goto("/register", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("button", { name: "Registrarte con Google" }),
  ).toBeVisible();
});

test("register y recuperar tienen un solo h1", async ({ page }) => {
  for (const path of ["/register", "/recuperar"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1"), `h1 en ${path}`).toHaveCount(1);
  }
});

test("reset-password sin sesión avisa que el link no es válido", async ({
  page,
}) => {
  await page.goto("/reset-password", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { level: 1, name: "El link no es válido" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Pedir un link nuevo" }),
  ).toHaveAttribute("href", "/recuperar");
});
