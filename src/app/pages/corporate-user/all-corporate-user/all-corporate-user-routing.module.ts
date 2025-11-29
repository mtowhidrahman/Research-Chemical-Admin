import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {AllCorporateUserComponent} from "./all-corporate-user.component";

const routes: Routes = [
  { path: '', component: AllCorporateUserComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AllCorporateUserRoutingModule { }
