import { Routes } from '@angular/router';
import { AgendarPage } from './pages/agendar.page/agendar.page';
import { PainelPage } from './pages/painel.page/painel.page';
import { LoginPage } from './pages/login.page/login.page';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: AgendarPage },
  { path: 'login', component: LoginPage },
  { path: 'painel', component: PainelPage, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
