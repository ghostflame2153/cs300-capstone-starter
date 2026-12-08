import { render, screen, fireEvent } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App.jsx";
import { MemoryRouter } from 'react-router';
import { BrowserRouter } from 'react-router';
import Nav from './Nav';
import Books from '../public/data/books.json';



test("shows the starter heading", () => {
 render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
  expect(screen.getByText("Current Plan")).toBeInTheDocument();
});




test("renders a main landmark", () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
  expect(screen.getByRole("main")).toBeInTheDocument();
});




test('toggles light and dark mode', () => {
  document.documentElement.classList.remove('dark-mode');

  render(
    <MemoryRouter>
      <Nav />
    </MemoryRouter>
  );

  const toggleBtn = screen.getByRole('button', { name: 'Switch to Dark Mode' });
  expect(document.documentElement.classList.contains('dark-mode')).toBe(false);

  fireEvent.click(toggleBtn);
  expect(document.documentElement.classList.contains('dark-mode')).toBe(true);
  expect(toggleBtn).toHaveAttribute('aria-label', 'Switch to Light Mode');

  fireEvent.click(toggleBtn);
  expect(document.documentElement.classList.contains('dark-mode')).toBe(false);
  expect(toggleBtn).toHaveAttribute('aria-label', 'Switch to Dark Mode');

    console.log("This test sought to test light/dark toggle")
});





test("shows the default empty plan message", () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
  expect(screen.getByText("No Current Plans")).toBeInTheDocument();
});
test("shows page not found for an unknown route", () => {
  render(
    <MemoryRouter initialEntries={["/this-page-does-not-exist"]}>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByText("Sorry, that page does not exist.")).toBeInTheDocument();
});