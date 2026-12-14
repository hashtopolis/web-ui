import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatToolbarModule } from '@angular/material/toolbar';

import { HorizontalNavComponent } from '@src/app/shared/navigation/horizontalnav.component';

@NgModule({
  declarations: [HorizontalNavComponent],
  imports: [CommonModule, MatToolbarModule, MatButtonToggleModule],
  exports: [HorizontalNavComponent]
})
export class HorizontalNavModule {}
