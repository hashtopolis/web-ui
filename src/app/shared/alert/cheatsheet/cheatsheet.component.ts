import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-cheatsheet',
  templateUrl: './cheatsheet.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class CheatsheetComponent {
  // Display Table Information
  attackmode: { _id: string; name: string; tooltip?: string | undefined }[] = [
    { _id: '0', name: 'Straight (Using rules)' },
    { _id: '1', name: 'Combination' },
    { _id: '3', name: 'Brute-force' },
    { _id: '4', name: 'PCFG (Probabilistic Context-Free Grammar)' },
    { _id: '5', name: 'Table' },
    { _id: '6', name: 'Hybrid Wordlist + Mask' },
    { _id: '7', name: 'Hybrid Mask + Wordlist' },
    { _id: '8', name: 'Generic' },
    { _id: '9', name: 'Association', tooltip: 'Only works when the task is assigned to a single agent' },
    { _id: '10', name: 'PRINCE' },
    { _id: '12', name: 'General Hybrid' },
    { _id: '13', name: 'Token Mask' }
  ];

  attackex = [
    {
      _id: 'Dictionary',
      name: '-w3 -O #HL# -a 0 example.dict'
    },
    {
      _id: 'Dictionary + Rules',
      name: '-w3 -O #HL# -a 0 example.dict -r rules/best66.rule'
    },
    {
      _id: 'Combination',
      name: '-w3 -O #HL# -a 1 example.dict example.dict'
    },
    {
      _id: 'Brute-force',
      name: '-w3 -O #HL# -a 3 ?a?a?a?a?a?a'
    },
    {
      _id: 'PCFG',
      name: '-w3 -O #HL# -a 4 example0.hash'
    },
    {
      _id: 'PCFG + ruleset',
      name: '-w3 -O #HL# -a 4 /path/to/ruleset'
    },
    {
      _id: 'Table',
      name: '-w3 -O #HL# -a 5 example.dict tables/leetspeak-common.table tables/toggle.table'
    },
    {
      _id: 'Hybrid Dictionary + Mask',
      name: '-w3 -O #HL# -a 6 example.dict ?a?a?a?a'
    },
    {
      _id: 'Hybrid Mask + Dictionary',
      name: '-w3 -O #HL# -a 7 ?a?a?a?a example.dict'
    },
    {
      _id: 'Generic',
      name: '-w3 -O #HL# -a 8 feeds/feed_wordlist.so 1word.dict -r rules/best66.rule'
    },
    {
      _id: 'Association',
      name: '-w3 -O #HL# -a 9 1word.dict -r rules/best66.rule'
    },
    {
      _id: 'PRINCE',
      name: '-w3 -O #HL# -a 10 example.dict'
    },
    {
      _id: 'General Hybrid',
      name: '-w3 -O #HL# -a 12 ?d?w?d?d example.dict'
    },
    {
      _id: 'General Hybrid (two dict)',
      name: '-w3 -O #HL# -a 12 ?w-?q! example.dict example.dict'
    },
    {
      _id: 'Token Mask',
      name: '-w3 -O #HL# -a 13 ?1?1?1 -1 tokensets/emoji.tokenset'
    }
  ];

  charsets = [
    { _id: '?l', name: 'abcdefghijklmnopqrstuvwxyz' },
    { _id: '?u', name: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
    { _id: '?d', name: '0123456789' },
    { _id: '?h', name: '0123456789abcdef' },
    { _id: '?H', name: '0123456789ABCDEF' },
    { _id: '?s', name: '«space»!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~' },
    { _id: '?a', name: '?l?u?d?s' },
    { _id: '?b', name: '0x00 - 0xff' }
  ];

  dataSource1 = new MatTableDataSource([...this.attackmode]);

  dataSource2 = new MatTableDataSource([...this.attackex]);

  dataSource3 = new MatTableDataSource([...this.charsets]);
}
