import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminGuard } from './auth/admin-guard';

const routes: Routes = [
  {
    path: 'success',
    loadComponent: () => import('./page/success/success').then((m) => m.Success),
  },
  {
    path: 'admin',
    canActivate: [AdminGuard],
    loadChildren: () => import('./admin/admin-module/admin-module').then((m) => m.AdminModule),
  },
  {
    path: '',
    loadChildren: () => import('./storefront/storefront.module').then((m) => m.StorefrontModule),
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
