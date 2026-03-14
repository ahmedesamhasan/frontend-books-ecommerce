import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BookCard } from '../components/book-card/book-card';
import { Cat } from '../components/cat/cat';
import { HeroSec } from '../components/hero-sec/hero-sec';
import { Cart } from '../page/cart/cart';
import { Category } from '../page/category/category';
import { Forget } from '../page/forget/forget';
import { HomeComponent } from '../page/home/home';
import { Login } from '../page/login/login';
import { Product } from '../page/product/product';
import { Profile } from '../page/profile/profile';
import { Register } from '../page/register/register';
import { StorefrontRoutingModule } from './storefront-routing.module';

@NgModule({
  declarations: [
    HomeComponent,
    Category,
    Profile,
    Cart,
    Login,
    Register,
    Forget,
    Product,
    BookCard,
    Cat,
    HeroSec,
  ],
  imports: [CommonModule, FormsModule, RouterModule, StorefrontRoutingModule],
})
export class StorefrontModule {}
