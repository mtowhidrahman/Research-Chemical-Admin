import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GalleryImageViewerComponent } from '../../shared/components/gallery-image-viewer/gallery-image-viewer.component';
import { NoContentComponent } from '../../shared/components/no-content/no-content.component';
import { PageLoaderComponent } from '../../shared/components/page-loader/page-loader.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { DaysRemainingPipe } from '../../shared/pipes/days-remaining.pipe';
import { LimitTextPipe } from '../../shared/pipes/limit-text.pipe';
import { ContactUsRoutingModule } from './contact-us-routing.module';
import { ContactUsComponent } from './contact-us.component';

@NgModule({
  declarations: [ContactUsComponent],
  imports: [
    CommonModule,
    ContactUsRoutingModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    PaginationComponent,
    NoContentComponent,
    PageLoaderComponent,
    GalleryImageViewerComponent,
    LimitTextPipe,
    DaysRemainingPipe,
  ],
})
export class ContactUsModule {}
