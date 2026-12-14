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
