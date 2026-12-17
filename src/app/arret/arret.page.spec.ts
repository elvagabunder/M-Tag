import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ArretPage } from './arret.page';

describe('ArretPage', () => {
  let component: ArretPage;
  let fixture: ComponentFixture<ArretPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ArretPage);
    fixture.componentRef.setInput('code', 'SEM:GENVH');
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
