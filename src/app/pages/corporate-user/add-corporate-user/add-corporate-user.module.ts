import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AddCorporateUserRoutingModule } from './add-corporate-user-routing.module';
import { AddCorporateUserComponent } from './add-corporate-user.component';
import {DigitOnlyModule} from "@uiowa/digit-only";
import {MatButtonModule} from "@angular/material/button";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatIconModule} from "@angular/material/icon";
import {MatInputModule} from "@angular/material/input";
import {MatOptionModule} from "@angular/material/core";
import {MatSelectModule} from "@angular/material/select";
import {ReactiveFormsModule} from "@angular/forms";
import {
  GalleryImagePickerComponent
} from "../../../shared/components/gallery-image-picker/gallery-image-picker.component";
import {MaterialModule} from "../../../material/material.module";


@NgModule({
  declarations: [
    AddCorporateUserComponent
  ],
  imports: [
    CommonModule,
    AddCorporateUserRoutingModule,
    DigitOnlyModule,
    GalleryImagePickerComponent,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatOptionModule,
    MatSelectModule,
    MaterialModule,
    ReactiveFormsModule,
    GalleryImagePickerComponent
  ]
})
export class AddCorporateUserModule { }
