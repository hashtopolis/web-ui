import { Observable, of } from 'rxjs';

import { AfterViewInit, ChangeDetectionStrategy, Component, OnInit } from '@angular/core';

import { DynamicModel } from '@models/base.model';
import { JHash } from '@models/hash.model';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { BaseTableComponent } from '@components/tables/base-table/base-table.component';
import { CracksTableCol, CracksTableColumnLabel } from '@components/tables/cracks-table/cracks-table.constants';
import { HTTableColumn, HTTableRouterLink } from '@components/tables/ht-table/ht-table.models';

import { CracksDataSource } from '@datasources/cracks.datasource';

import { HashListFormatLabels } from '@src/app/core/_constants/hashlist.config';
import { FilterType } from '@src/app/core/_models/request-params.model';
import { formatUnixTimestamp } from '@src/app/shared/utils/datetime';

@Component({
  selector: 'app-cracks-table',
  templateUrl: './cracks-table.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class CracksTableComponent extends BaseTableComponent implements OnInit, AfterViewInit {
  tableColumns: HTTableColumn[] = [];
  dataSource: CracksDataSource;
  selectedFilterColumn: HTTableColumn;
  ngOnInit(): void {
    this.setColumnLabels(CracksTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new CracksDataSource(this.injector);
    this.dataSource.setColumns(this.tableColumns);
  }

  ngAfterViewInit(): void {
    // Wait until paginator is defined
    this.dataSource.loadAll().then(() => {});
  }

  filter(input: string) {
    const selectedColumn = this.selectedFilterColumn;
    if (input && input.length > 0) {
      this.dataSource.loadAll({
        value: input,
        field: selectedColumn.dataKey ?? '',
        operator: FilterType.ICONTAINS,
        parent: selectedColumn.parent
      });
      return;
    } else {
      this.dataSource.loadAll(); // Reload all data if input is empty
    }
  }
  handleBackendSqlFilter(event: string) {
    if (event && event.trim().length > 0) {
      this.filter(event);
    } else {
      // Clear the filter when search box is cleared
      this.dataSource.clearFilter();
    }
  }

  getColumns(): HTTableColumn[] {
    return [
      {
        id: CracksTableCol.FOUND,
        dataKey: 'timeCracked',
        render: (crack: JHash) => formatUnixTimestamp(crack.timeCracked, this.dateTimeFormat),
        isSortable: true,
        export: async (crack: JHash) => formatUnixTimestamp(crack.timeCracked, this.dateTimeFormat)
      },
      {
        id: CracksTableCol.PLAINTEXT,
        dataKey: 'plaintext',
        isSortable: true,
        isSearchable: true,
        export: async (crack: JHash) => crack.plaintext
      },
      {
        id: CracksTableCol.HASH,
        dataKey: 'hash',
        isSortable: true,
        isSearchable: true,
        copy: { label: 'Hash value', value: (crack: JHash) => crack.hash },
        truncate: {
          dialogTitle: (crack: JHash) => (crack.hashlist?.name ? `Full hash for: ${crack.hashlist.name}` : 'Full hash')
        },
        export: async (crack: JHash) => crack.hash
      },
      {
        id: CracksTableCol.AGENT,
        dataKey: 'agentId',
        isSortable: false,
        routerLink: (crack: JHash) => this.renderAgentLinkFromHash(crack),
        export: async (crack: JHash) => (crack.chunk?.agentId ?? '') + ''
      },
      {
        id: CracksTableCol.TASK,
        dataKey: 'taskId',
        isSortable: false,
        routerLink: (crack: JHash) => this.renderTaskLinkFromHash(crack),
        export: async (crack: JHash) => (crack.chunk?.taskId ?? '') + ''
      },
      {
        id: CracksTableCol.CHUNK,
        dataKey: 'chunkId',
        isSortable: true,
        routerLink: (crack: JHash) => this.renderChunkLinkFromHash(crack),
        export: async (crack: JHash) => crack.chunkId + ''
      },
      {
        id: CracksTableCol.TYPE,
        dataKey: 'hashlistId',
        isSortable: true,
        render: (crack: JHash) =>
          crack.hashlist?.format !== undefined ? this.sanitize(HashListFormatLabels[crack.hashlist.format]) : '',
        export: async (crack: JHash) =>
          crack.hashlist?.format !== undefined ? HashListFormatLabels[crack.hashlist.format] : ''
      }
    ];
  }

  /**
   * Render an edit link to a defined object from a given chunk contained in a hash
   * @param hash - the hash model to render the link for
   * @param relativePath - relative URL path fot the link
   * @param context - the context path of the link
   * @param modelIDKey - the parameter of the model ID based on the hashes chunk model
   * @private
   */
  private renderEditLinkFromHash(hash: JHash, relativePath: string, context: string, modelIDKey: string) {
    const links: HTTableRouterLink[] = [];
    if (hash) {
      const chunk = hash.chunk;
      if (chunk) {
        const modelID = (chunk as unknown as DynamicModel)[modelIDKey] as string | number;
        links.push({
          routerLink: [relativePath, context, modelID, 'edit'],
          label: modelID
        });
      }
    }
    return of(links);
  }

  /**
   * Render edit link to agent for a given hash model
   * @param hash - the hash model to render the link for
   * @return observable containing an array of router links to be rendered in HTML
   * @private
   */
  private renderAgentLinkFromHash(hash: JHash): Observable<HTTableRouterLink[]> {
    return this.renderEditLinkFromHash(hash, '/agents', 'show-agents', 'agentId');
  }

  /**
   * Render edit link to task for a given hash model
   * @param hash - the hash model to render the link for
   * @return observable containing an array of router links to be rendered in HTML
   * @private
   */
  private renderTaskLinkFromHash(hash: JHash): Observable<HTTableRouterLink[]> {
    return this.renderEditLinkFromHash(hash, '/tasks', 'show-tasks', 'taskId');
  }

  /**
   * Render chunk link to be displayed in HTML code
   * @param crack - cracked hash object to render router link for
   * @return observable object containing a router link array
   */
  private renderChunkLinkFromHash(crack: JHash): Observable<HTTableRouterLink[]> {
    const links: HTTableRouterLink[] = [];
    if (crack && crack.chunkId !== null) {
      links.push({
        routerLink: ['/tasks', 'chunks', crack.chunkId, 'view'],
        label: crack.chunkId
      });
    }
    return of(links);
  }

  // --- Action functions ---
  exportActionClicked(event: ActionMenuEvent<JHash[]>): void {
    const visibleColumnIds = this.table.displayedColumns.map(Number);
    const visibleColumns = this.tableColumns.filter((col) => visibleColumnIds.includes(col.id));
    this.exportService.handleExportAction<JHash>(event, visibleColumns, CracksTableColumnLabel, 'hashtopolis-cracks');
  }
}
