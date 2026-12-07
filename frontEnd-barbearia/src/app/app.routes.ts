import { Routes } from '@angular/router';
import { AgendarPage } from './pages/agendar.page/agendar.page';
import { PainelPage } from './pages/painel.page/painel.page';

export const routes: Routes = [
  { path: '', component: AgendarPage },
  { path: 'painel', component: PainelPage },
  { path: '**', redirectTo: '' },
];
