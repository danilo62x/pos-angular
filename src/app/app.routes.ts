import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'pdv', loadComponent: () => import('./pages/app/pdv.component').then((m) => m.PdvPageComponent) },
      { path: 'vendas', loadComponent: () => import('./pages/app/sales.component').then((m) => m.SalesPageComponent) },
      { path: 'produtos', loadComponent: () => import('./pages/app/products.component').then((m) => m.ProductsPageComponent) },
      { path: 'fornecedores', loadComponent: () => import('./pages/app/suppliers.component').then((m) => m.SuppliersPageComponent) },
      { path: 'caixa', loadComponent: () => import('./pages/app/cash.component').then((m) => m.CashPageComponent) },
      { path: 'relatorios', loadComponent: () => import('./pages/app/reports.component').then((m) => m.ReportsPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/landing.component').then((m) => m.LandingPageComponent) },
      { path: 'recursos', loadComponent: () => import('./pages/public/features.component').then((m) => m.FeaturesPageComponent) },
      { path: 'precos', loadComponent: () => import('./pages/public/pricing.component').then((m) => m.PricingPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
