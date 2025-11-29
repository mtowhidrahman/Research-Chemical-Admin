import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AllRmrPageRoutingModule } from './all-rmr-page-routing.module';
import { AllRmrPageComponent } from './all-rmr-page.component';
import {DigitOnlyModule} from "@uiowa/digit-only";
import {
    GalleryImagePickerComponent
} from "../../../../shared/components/gallery-image-picker/gallery-image-picker.component";
import {MatButtonModule} from "@angular/material/button";
import {MatDatepickerModule} from "@angular/material/datepicker";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatIconModule} from "@angular/material/icon";
import {MatInputModule} from "@angular/material/input";
import {MatOptionModule} from "@angular/material/core";
import {MatSelectModule} from "@angular/material/select";
import {MatTooltipModule} from "@angular/material/tooltip";
import {MaterialModule} from "../../../../material/material.module";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {DaysRemainingPipe} from "../../../../shared/pipes/days-remaining.pipe";
import {
  GalleryImageViewerComponent
} from "../../../../shared/components/gallery-image-viewer/gallery-image-viewer.component";
import {LimitTextPipe} from "../../../../shared/pipes/limit-text.pipe";
import {NoContentComponent} from "../../../../shared/components/no-content/no-content.component";
import {PageLoaderComponent} from "../../../../shared/components/page-loader/page-loader.component";
import {PaginationComponent} from "../../../../shared/components/pagination/pagination.component";


@NgModule({
  declarations: [
    AllRmrPageComponent
  ],
  imports: [
    CommonModule,
    AllRmrPageRoutingModule,
    DigitOnlyModule,
    GalleryImagePickerComponent,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatOptionModule,
    MatSelectModule,
    MatTooltipModule,
    MaterialModule,
    ReactiveFormsModule,
    DaysRemainingPipe,
    FormsModule,
    GalleryImageViewerComponent,
    LimitTextPipe,
    NoContentComponent,
    PageLoaderComponent,
    PaginationComponent
  ]
})
export class AllRmrPageModule { }
