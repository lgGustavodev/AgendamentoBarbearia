import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PainelPage } from './painel.page';

describe('PainelPage', () => {
  let component: PainelPage;
  let fixture: ComponentFixture<PainelPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PainelPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PainelPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
