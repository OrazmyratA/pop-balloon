import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CompletionRoutingModule } from './completion-routing.module';
import { CompletionComponent } from './completion/completion.component';


@NgModule({
  declarations: [
    CompletionComponent
  ],
  imports: [
    CommonModule,
    CompletionRoutingModule,
    FormsModule
  ]
})
export class CompletionModule { }