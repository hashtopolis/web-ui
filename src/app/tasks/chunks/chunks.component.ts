import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AutoTitleService } from '@services/shared/autotitle.service';

@Component({
  selector: 'app-chunks',
  templateUrl: './chunks.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ChunksComponent {
  constructor() {
    inject(AutoTitleService).set(['Show Chunks']);
  }
}
