import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {AddCorporateUserComponent} from "./add-corporate-user.component";

const routes: Routes = [
  { path: '', component: AddCorporateUserComponent },
  { path: ':id', component: AddCorporateUserComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AddCorporateUserRoutingModule { }
