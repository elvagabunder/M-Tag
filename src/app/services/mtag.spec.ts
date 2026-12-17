import { TestBed } from '@angular/core/testing';

import { Mtag } from './mtag';

describe('Mtag', () => {
  let service: Mtag;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Mtag);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
