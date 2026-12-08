import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AgendaGrade } from './agenda-grade';

describe('AgendaGrade', () => {
  let component: AgendaGrade;
  let fixture: ComponentFixture<AgendaGrade>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgendaGrade],
    }).compileComponents();

    fixture = TestBed.createComponent(AgendaGrade);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
