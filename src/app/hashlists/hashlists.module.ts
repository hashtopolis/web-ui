import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input'; // You may need to import other modules based on your application's requirements.
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { RouterModule } from '@angular/router';

import { CoreComponentsModule } from '@components/core-components.module';
import { NewSuperhashlistComponent } from '@components/forms/custom-forms/superhashlist/new-superhashlist/new-superhashlist.component';

import { HashlistPretaskBuilderTableComponent } from '@src/app/core/_components/tables/hashlist-pretask-builder-table/hashlist-pretask-builder-table.component';
import { HashlistSupertaskBuilderTableComponent } from '@src/app/core/_components/tables/hashlist-supertask-builder-table/hashlist-supertask-builder-table.component';
import { DebounceDirective } from '@src/app/core/_directives/debounce.directive';
import { EditHashlistComponent } from '@src/app/hashlists/edit-hashlist/edit-hashlist.component';
import { HashesComponent } from '@src/app/hashlists/hashes/hashes.component';
import { HashlistComponent } from '@src/app/hashlists/hashlist/hashlist.component';
import { HashlistRoutingModule } from '@src/app/hashlists/hashlists-routing.module';
import { ImportCrackedHashesComponent } from '@src/app/hashlists/import-cracked-hashes/import-cracked-hashes.component';
import { NewHashlistComponent } from '@src/app/hashlists/new-hashlist/new-hashlist.component';
import { SearchHashComponent } from '@src/app/hashlists/search-hash/search-hash.component';
import { ShowCracksComponent } from '@src/app/hashlists/show-cracks/show-cracks.component';
import { SuperhashlistComponent } from '@src/app/hashlists/superhashlist/superhashlist.component';
import { ComponentsModule } from '@src/app/shared/components.module';
import { CoreFormsModule } from '@src/app/shared/forms.module';
import { PipesModule } from '@src/app/shared/pipes.module';

@NgModule({
  declarations: [
    ImportCrackedHashesComponent,
    NewSuperhashlistComponent,
    SuperhashlistComponent,
    EditHashlistComponent,
    HashlistPretaskBuilderTableComponent,
    HashlistSupertaskBuilderTableComponent,
    NewHashlistComponent,
    SearchHashComponent,
    ShowCracksComponent,
    HashlistComponent,
    HashesComponent
  ],
  imports: [
    DebounceDirective,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    HashlistRoutingModule,
    ReactiveFormsModule,
    CoreFormsModule,
    CoreComponentsModule,
    FontAwesomeModule,
    ComponentsModule,
    CoreFormsModule,
    CommonModule,
    RouterModule,
    FormsModule,
    PipesModule
  ]
})
export class HashlistModule {}
