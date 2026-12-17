import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LignePage } from './ligne.page';

describe('LignePage', () => {
  let component: LignePage;
  let fixture: ComponentFixture<LignePage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(LignePage);
    fixture.componentRef.setInput('ligneId', 'SEM:A');
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
