import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AVenirPage } from './a-venir.page';

describe('AVenirPage', () => {
  let component: AVenirPage;
  let fixture: ComponentFixture<AVenirPage>;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(AVenirPage);
    fixture.componentRef.setInput('titre', 'Services');
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
