import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {AllRmrPageComponent} from "./all-rmr-page.component";

const routes: Routes = [
  { path: '', component: AllRmrPageComponent },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AllRmrPageRoutingModule { }
