import { expect, test } from "@playwright/test";

/**
 * Scaffold de smoke autenticado.
 *
 * Se saltea solo si faltan las credenciales. Para correrlo:
 *
 *   E2E_USER_EMAIL=... E2E_USER_PASSWORD=... npm run test:e2e
 *
 * Usar un usuario de prueba, nunca la cuenta real de un alumno. Todavía no hay
 * proyecto de staging confirmado: cuando exista, apuntar E2E_BASE_URL ahí.
 */

const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;

test.describe("sesión autenticada", () => {
  test.skip(!email || !password, "Faltan E2E_USER_EMAIL / E2E_USER_PASSWORD");

  test("login y acceso al panel del alumno", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/email/i).fill(email!);
    await page.getByLabel(/contraseña/i).fill(password!);
    await page.getByRole("button", { name: /ingresar|entrar/i }).click();

    await expect(page).toHaveURL(/\/alumno/, { timeout: 15_000 });
    await expect(page.locator("body")).toContainText(/atletix/i);
  });
});
