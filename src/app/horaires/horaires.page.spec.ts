import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { HorairesPage } from './horaires.page';

describe('HorairesPage', () => {
  let component: HorairesPage;
  let fixture: ComponentFixture<HorairesPage>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(HorairesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
