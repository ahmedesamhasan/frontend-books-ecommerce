import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Cart } from '../page/cart/cart';
import { Category } from '../page/category/category';
import { Forget } from '../page/forget/forget';
import { HomeComponent } from '../page/home/home';
import { Login } from '../page/login/login';
import { Product } from '../page/product/product';
import { Profile } from '../page/profile/profile';
import { Register } from '../page/register/register';

const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'category', component: Category },
  { path: 'profile', component: Profile },
  { path: 'cart', component: Cart },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'forget', component: Forget },
  { path: 'product/:id', component: Product },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class StorefrontRoutingModule {}
