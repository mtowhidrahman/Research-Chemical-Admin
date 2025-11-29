import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DigitOnlyModule } from '@uiowa/digit-only';
import { MaterialModule } from '../material/material.module';
import { GalleryImagePickerComponent } from '../shared/components/gallery-image-picker/gallery-image-picker.component';
import { GalleryImageViewerComponent } from '../shared/components/gallery-image-viewer/gallery-image-viewer.component';
import { HeaderComponent } from '../shared/components/header/header.component';
import { HtmlEditorComponent } from '../shared/components/html-editor/html-editor.component';
import { NoContentComponent } from '../shared/components/no-content/no-content.component';
import { PageLoaderComponent } from '../shared/components/page-loader/page-loader.component';
import { PaginationComponent } from '../shared/components/pagination/pagination.component';
import { RouteProgressComponent } from '../shared/components/route-progress/route-progress.component';
import { DaysRemainingPipe } from '../shared/pipes/days-remaining.pipe';
import { LimitTextPipe } from '../shared/pipes/limit-text.pipe';
import { ThemesComponent } from './customization/themes/themes.component';
import { PagesRoutingModule } from './pages-routing.module';
import { PagesComponent } from './pages.component';
import { AddRmrPageComponent } from './catalog/rmr/add-rmr-page/add-rmr-page.component';

@NgModule({
  declarations: [PagesComponent, ThemesComponent, AddRmrPageComponent],
  imports: [
    CommonModule,
    PagesRoutingModule,
    HeaderComponent,
    RouteProgressComponent,
    MatButtonModule,
    FormsModule,
    MatIconModule,
    MaterialModule,
    DigitOnlyModule,
    GalleryImagePickerComponent,
    HtmlEditorComponent,
    DaysRemainingPipe,
    GalleryImageViewerComponent,
    LimitTextPipe,
    NoContentComponent,
    PageLoaderComponent,
    PaginationComponent,
  ],
})
export class PagesModule {}
