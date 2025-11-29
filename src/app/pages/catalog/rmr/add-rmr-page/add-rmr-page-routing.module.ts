import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {AddRmrPageComponent} from "./add-rmr-page.component";

const routes: Routes = [
  { path: '', component: AddRmrPageComponent },
  { path: ':id', component: AddRmrPageComponent },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AddRmrPageRoutingModule { }
