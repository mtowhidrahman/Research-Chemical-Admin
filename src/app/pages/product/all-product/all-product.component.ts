import {AfterViewInit, Component, inject, OnDestroy, ViewChild} from '@angular/core';
import {DataTableSelectionBase} from "../../../mixin/data-table-select-base.mixin";
import {FormBuilder, FormGroup, NgForm} from "@angular/forms";
import {Category} from "../../../interfaces/common/category.interface";
import {SubCategory} from "../../../interfaces/common/sub-category.interface";
import {Select} from "../../../interfaces/core/select";
import {DATA_STATUS, TABLE_TAB_DATA} from "../../../core/utils/app-data";
import {debounceTime, distinctUntilChanged, filter, map, Subscription} from "rxjs";
import {ActivatedRoute, Router} from "@angular/router";
import {MatDialog} from "@angular/material/dialog";
import {UiService} from "../../../services/core/ui.service";
import {ReloadService} from "../../../services/core/reload.service";
import {SubCategoryService} from "../../../services/common/sub-category.service";
import {Clipboard} from "@angular/cdk/clipboard";
import {CategoryService} from "../../../services/common/category.service";
import {PageDataService} from "../../../services/core/page-data.service";
import {Title} from "@angular/platform-browser";
import {ProductService} from "../../../services/common/product.service";
import {FilterData} from "../../../interfaces/core/filter-data";
import {Pagination} from "../../../interfaces/core/pagination";
import {ConfirmDialogComponent} from "../../../shared/components/ui/confirm-dialog/confirm-dialog.component";
import {
  TableDetailsDialogComponent
} from "../../../shared/dialog-view/table-details-dialog/table-details-dialog.component";
import {ShopService} from "../../../services/common/shop.service";
import {Shop} from "../../../interfaces/common/shop.interface";
import {DATABASE_KEY} from "../../../core/utils/global-variable";
import {StorageService} from "../../../services/core/storage.service";
import {Tag} from "../../../interfaces/common/tag.interface";
import {TagService} from "../../../services/common/tag.service";
import {VendorService} from "../../../services/vendor/vendor.service";
import {SettingService} from "../../../services/common/setting.service";
import {StringToSlugPipe} from "../../../shared/pipes/string-to-slug.pipe";

@Component({
  selector: 'app-all-product',
  templateUrl: './all-product.component.html',
  styleUrl: './all-product.component.scss',
  providers: [StringToSlugPipe]
})
export class AllProductComponent extends DataTableSelectionBase(Component) implements AfterViewInit, OnDestroy {

  // Decorator
  @ViewChild('searchForm', {static: true}) private searchForm: NgForm;
  isPopupVisible = false;
  // Form Data
  dataForm?: FormGroup;
  // Store Data
  override allTableData: any[] = [];
  protected categories: Category[] = [];
  protected subCategories: SubCategory[] = [];
  protected dataStatus: Select[] = DATA_STATUS;
  protected tableTabData: Select[] = TABLE_TAB_DATA;
  protected selectedTab: string = this.tableTabData[0].value;
  protected shopId?: string;
  protected shop?: Shop;
  protected tags: Tag[] = [];
  protected adminRole:any;

  // Gallery View
  protected isGalleryOpen: boolean = false;
  protected galleryImages: string[] = [];
  protected selectedImageIndex: number = 0;

  // Pagination
  protected currentPage = 1;
  protected totalData = 0;
  protected dataPerPage = 10;

  // Filter
  filter: any = null;
  defaultFilter: any = null;
  searchQuery = null;
  private sortQuery = {createdAt: -1};
  private readonly select: any = {
    name: 1,
    slug: 1,
    category: 1,
    subCategory: 1,
    images: 1,
    brand: 1,
    costPrice: 1,
    salePrice: 1,
    deleteDateString: 1,
    discountType: 1,
    discountAmount: 1,
    quantity: 1,
    status: 1,
    priority: 1,
    tags: 1,
    createdAt: 1,
  }

  // Loading
  isLoading: boolean = true;

  // Active Data Store
  activeSort: number = null;
  activeFilter1: number = null;
  activeFilter2: number = null;


  // Subscriptions
  private subscriptions: Subscription[] = [];

  // Inject
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly uiService = inject(UiService);
  private readonly reloadService = inject(ReloadService);
  private readonly subCategoryService = inject(SubCategoryService);
  private readonly clipboard = inject(Clipboard);
  private readonly categoryService = inject(CategoryService);
  // private readonly childCategoryService = inject(ChildCategoryService);
  private readonly pageDataService = inject(PageDataService);
  private readonly title = inject(Title);
  private readonly productService = inject(ProductService);
  private readonly shopService = inject(ShopService);
  private readonly storageService = inject(StorageService);
  private readonly tagService = inject(TagService);
  private readonly fb = inject(FormBuilder);
  private readonly vendorService = inject(VendorService);
  private readonly stringToSlugPipe = inject(StringToSlugPipe);


  ngOnInit() {
    this.adminRole = this.vendorService.getUserRole();
    this.initDataForm();
    // Reload Data
    const subReload = this.reloadService.refreshData$.subscribe(() => {
      this.getAllProducts();
    });
    this.subscriptions.push(subReload);

    // Get Data from Param
    const subActivateRoute = this.activatedRoute.queryParamMap.subscribe(qParam => {
      if (qParam && qParam.get('page')) {
        this.currentPage = Number(qParam.get('page'));
      } else {
        this.currentPage = 1;
      }
      if (qParam && qParam.get('search')) {
        this.searchQuery = qParam.get('search');
      }

      this.getAllProducts();
    });

    this.subscriptions.push(subActivateRoute);

    // Base Data
    this.setPageData();
    this.getAllCategories();
    this.getAllSubCategories();
    this.getAllProducts();
    this.initImageGalleryView();
    this.getAllTags();


    this.shopId = this.storageService.getDataFromEncryptLocal(
      DATABASE_KEY.encryptShop
    )?.shop;
    if (this.shopId){
      this.getShopById();
    }

  }

  private initDataForm() {
    this.dataForm = this.fb.group({
      tags: [null],
    });
  }

  onSubmit() {

    const mData = {
      ...this.dataForm.value,
    }

    if (this.dataForm.value.tags && this.dataForm.value.tags.length) {
      const tags: any[] = [];
      this.dataForm.value.tags.forEach(m => {
        const fTag = this.tags.find(f => m === f._id);
        tags.push(fTag);
      })
      mData.tags = tags
    }
      this.updateMultipleProductById(mData);

      this.isPopupVisible = false;
  }


  ngAfterViewInit(): void {

    const formValue = this.searchForm.valueChanges;
    const subSearch = formValue.pipe(
      map((t: any) => t['searchTerm']),
      filter(() => this.searchForm.valid),
      debounceTime(500),
      distinctUntilChanged(),
    ).subscribe((searchTerm: string) => {
      if (searchTerm) {
        // Update query params with the new search term
        this.router.navigate([], {
          queryParams: {search: searchTerm},
          queryParamsHandling: 'merge'
        }).then();
      } else {
        // Remove search query param when input is empty
        this.router.navigate([], {
          queryParams: {search: null},
          queryParamsHandling: 'merge'
        }).then();
      }
    });

    this.subscriptions.push(subSearch);
  }

  /**
   * Base Init Methods
   * initImageGalleryView()
   */
  private initImageGalleryView() {
    const subGalleryImageView = this.activatedRoute.queryParamMap.subscribe((qParam) => {
      if (!qParam.get('gallery-image-view')) {
        this.closeGallery();
      }
    });
    this.subscriptions.push(subGalleryImageView);
  }

  openPopup() {
    this.isPopupVisible = true;
  }

  closePopup() {
    this.isPopupVisible = false;
  }
  /**
   * Page Data
   * setPageData()
   */
  private setPageData(): void {
    this.title.setTitle('Product');
    this.pageDataService.setPageData({
      title: 'Product',
      navArray: [
        {name: 'Dashboard', url: `/dashboard`},
        {name: 'Product', url: 'https://www.youtube.com/embed/ByDFUgBgBeE?si=tfXJO-lz7l8eCWnC'},
      ]
    })
  }


  /**
   * Handle Tab
   * onTabChange()
   */
  onTabChange(data: string) {
    this.selectedTab = data;
    if (data === 'all') {
      this.filter = null;
    } else {
      this.filter = {status: data}
    }
    this.onClearSelection();
    this.onClearDataQuery(this.filter);
  }

  handleProductNameLinkable(event: any){
    event?.stopPropagation();
    // const url = `https://${this.shop?.domain}/product-details/${slug}`;
    // window.location.href = url;
  }

  onFileSelect(event: any) {
    const file = event.target.files[0];

    if (!file) {
      this.uiService.message('No file selected.', 'warn');
      return;
    }

    if (!file.name.endsWith('.csv')) {
      this.uiService.message('Please upload a valid CSV file.', 'warn');
      return;
    }

    const reader = new FileReader();

    reader.onload = (e: any) => {
      const csvText = e.target.result;
      const lines = csvText.split('\n').filter(line => line.trim() !== '');

      const headers = lines[0].split(',').map(h => h.trim());

      const parsedData = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const obj: any = {};
        headers.forEach((header, index) => {
          obj[header] = values[index];
        });

        return {
          name: obj.name?.trim(),
          slug: this.autoGenerateSlugValue(obj.name),
          category: obj.category,
          subCategory: obj.subCategory,
          costPrice: +obj.costPrice,
          salePrice: +obj.salePrice,
          regularPrice: +obj.regularPrice,
          quantity: +obj.quantity,
        };
      });

      this.productService.bulkImportProducts(parsedData)
        .subscribe({
          next: (res) => {
            if (res.success) {
              this.uiService.message('Products imported successfully!', 'success');
              setTimeout(() => {
                location.reload();
              }, 500);
            } else {
              this.uiService.message(res.message || 'Import failed!', 'warn');
            }
          },
          error: (err) => {
            console.error('Error importing products:', err);
            this.uiService.message('Something went wrong while importing.', 'warn');
          },
        });
    };

    reader.readAsText(file);
  }

  autoGenerateSlugValue(value: string): string {
    if (!value) return '';

    return value
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')  // remove non-alphanumeric except space/dash
      .replace(/\s+/g, '-')      // replace spaces with dash
      .replace(/-+/g, '-')       // collapse multiple dashes
      .replace(/^-+|-+$/g, '');  // remove starting/ending dashes
  }



  /**
   * HTTP REQ HANDLE
   * getAllCategories()
   * getAllSubCategories()
   * deleteMultipleProductById()
   * updateMultipleUserById()
   */

  private getAllCategories() {
    const filterData: FilterData = {
      pagination: null,
      filter: null,
      select: {
        name: 1,
      },
      sort: {name: 1}
    }
    const subscription = this.categoryService.getAllCategories(filterData, null)
      .subscribe({
        next: res => {
          this.categories = res.data;
        },
        error: error => {
          console.log(error);
        }
      });
    this.subscriptions.push(subscription);
  }

  private getAllSubCategories() {
    const filterData: FilterData = {
      pagination: null,
      filter: null,
      select: {
        name: 1,
      },
      sort: {name: 1}
    }
    const subscription = this.subCategoryService.getAllSubCategories(filterData, null)
      .subscribe({
        next: res => {
          this.subCategories = res.data;
        },
        error: error => {
          console.log(error);
        }
      });
    this.subscriptions.push(subscription);
  }


  private getAllProducts() {
    // console.log('getAllSubCategories')
    const pagination: Pagination = {
      pageSize: Number(this.dataPerPage),
      currentPage: Number(this.currentPage) - 1
    };

    const filterData: FilterData = {
      pagination: pagination,
      filter: {
        ...this.filter,
        ...(this.filter?.status ? {} : {status: {$ne: 'trash'}})
      },
      select: this.select,
      sort: this.sortQuery
    }

    const subscription = this.productService.getAllProducts(filterData, this.searchQuery)
      .subscribe({
        next: res => {
          this.allTableData = res.data;
          this.totalData = res.count ?? 0;
          if (this.allTableData && this.allTableData.length) {
            this.allTableData.forEach((m, i) => {
              const index = this.selectedIds.findIndex(f => f === m._id);
              this.allTableData[i].select = index !== -1;
            });
            this.checkSelectionData();
          }
          this.isLoading = false;
        },
        error: err => {
          this.isLoading = false;
          console.log(err)
        }
      });
    this.subscriptions.push(subscription);
  }
  private getShopById() {
    const subscription = this.shopService.getShopById(this.shopId).subscribe({
      next: (res) => {
        if (res.data) {
          this.shop = res.data;
        }
      },
      error: (error) => {
        console.log(error);
      },
    });
    this.subscriptions.push(subscription);
  }

  private getAllTags() {
    // Select
    const mSelect = {
      name: 1,
      slug: 1
    }

    const filterData: FilterData = {
      pagination: null,
      filter: null,
      select: mSelect,
      sort: {name: 1}
    }


const subscription = this.tagService.getAllTags(filterData, null)
      .subscribe({
        next: (res) => {
          this.tags = res.data;
        }, error: (error) => {
          console.log(error);
        },
      });
    this.subscriptions.push(subscription);
  }

  private deleteMultipleProductById() {
    const subscription = this.productService.deleteMultipleProductById(this.selectedIds)
      .subscribe({
        next: res => {
          if (res.success) {
            this.selectedIds = [];
            this.uiService.message(res.message, 'success');
            this.checkAndUpdateSelect();
            // fetch Data
            if (this.currentPage > 1) {
              this.router.navigate([], {queryParams: {page: 1}}).then();
            } else {
              this.reloadService.needRefreshData$();
            }
          } else {
            this.uiService.message(res.message, 'warn')
          }
        },
        error: err => {
          console.log(err)
        }
      });
    this.subscriptions.push(subscription);
  }

  private deleteMultipleProductsById() {
    const subscription = this.productService.deleteMultipleProductsById(this.selectedIds)
      .subscribe({
        next: res => {
          if (res.success) {
            this.selectedIds = [];
            this.uiService.message(res.message, 'success');
            this.checkAndUpdateSelect();
            // fetch Data
            if (this.currentPage > 1) {
              this.router.navigate([], {queryParams: {page: 1}}).then();
            } else {
              this.reloadService.needRefreshData$();
            }
          } else {
            this.uiService.message(res.message, 'warn')
          }
        },
        error: err => {
          console.log(err)
        }
      });
    this.subscriptions.push(subscription);
  }

  private updateMultipleProductById(data: any) {
    const subscription = this.productService.updateMultipleProductById(this.selectedIds, data)
      .subscribe({
        next: res => {
          if (res.success) {
            this.selectedIds = [];
            this.checkAndUpdateSelect();
            this.reloadService.needRefreshData$();
            this.uiService.message(res.message, 'success');
            this.dataForm.reset()
          } else {
            this.uiService.message(res.message, 'wrong')
          }
        },
        error: err => {
          console.log(err)
        }
      });
    this.subscriptions.push(subscription);
  }


  /**
   * Filter & Sort Methods
   * reFetchData()
   * sortData()
   * filterData()
   * onClearDataQuery()
   * onClearSearch()
   * isFilterChange()
   */

  private reFetchData() {
    if (this.currentPage > 1) {
      this.router.navigate([], {queryParams: {page: 1}}).then();
    } else {
      this.getAllProducts();
    }
  }

  sortData(query: any, type: number) {
    if (this.activeSort === type) {
      this.sortQuery = {createdAt: -1};
      this.activeSort = null;
    } else {
      this.sortQuery = query;
      this.activeSort = type;
    }
    this.getAllProducts();
  }

  filterData(value: any, type: any, index: number,) {
    switch (type) {
      case 'category': {
        if (value) {
          this.filter = {...this.filter, ...{'category._id': value}};
          this.activeFilter1 = index;
        }
        else {
          delete this.filter['category._id'];
          this.activeFilter1 = null;
        }
        break;
      }
      case 'subCategory': {
        if (value) {
          this.filter = {...this.filter, ...{'subCategory._id': value}};
          this.activeFilter2 = index;
        }
        else {
          delete this.filter['subCategory._id'];
          this.activeFilter2 = null;
        }
        break;
      }
      default: {
        break;
      }
    }
    // Re fetch Data
    this.reFetchData();
  }

  onClearDataQuery(filter?: any) {
    this.activeSort = null;
    this.activeFilter1 = null;
    this.sortQuery = {createdAt: -1};
    this.filter = filter ?? null;
    // Re fetch Data
    this.reFetchData();
  }

  onClearSearch() {
    this.searchForm.reset();
    this.searchQuery = null;
    this.router.navigate([], {queryParams: {search: null}}).then();
  }

  get isFilterChange(): boolean {
    if (!this.filter) {
      return false;
    } else {
      return !this.utilsService.checkObjectDeepEqual(this.defaultFilter ?? {}, this.filter ?? {}, 'status');
    }
  }


  /**
   * COMPONENT DIALOG VIEW
   * openConfirmDialog()
   * openDetailsDialog()
   */
  public openConfirmDialog(type: string, data?: any) {
    if (type === 'delete') {
      if(this.selectedTab !== 'trash'){
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        maxWidth: '400px',
        data: {
          title: 'Confirm Delete',
          message: 'Are you sure you want delete this data?'
        }
      });
      dialogRef.afterClosed().subscribe(dialogResult => {
        if (dialogResult) {

          this.deleteMultipleProductsById();
        }
      });
      }else{
        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          maxWidth: '400px',
          data: {
            title: 'Confirm Delete',
            message: 'Are you sure you want delete this data?'
          }
        });
        dialogRef.afterClosed().subscribe(dialogResult => {
          if (dialogResult) {
            this.deleteMultipleProductsById();
          }
        });
      }

    } else if (type === 'edit') {
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        maxWidth: '400px',
        data: {
          title: 'Confirm Edit',
          message: 'Are you sure you want edit this data?'
        }
      });
      dialogRef.afterClosed().subscribe(dialogResult => {
        if (dialogResult) {
          this.updateMultipleProductById(data);
        }
      });
    }
    else if (type === 'trash') {
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        maxWidth: '400px',
        data: {
          title: 'Confirm Edit',
          message: 'Are you sure you want clean this data?'
        }
      });
      dialogRef.afterClosed().subscribe(dialogResult => {
        if (dialogResult) {
          this.deleteAllTrashByShop();
        }
      });
    }

    else if (type === 'clone') {
      const dialogRef = this.dialog.open(ConfirmDialogComponent, {
        maxWidth: '400px',
        data: {
          title: 'Confirm Clone',
          message: 'Are you sure you want clone this data?'
        }
      });
      dialogRef.afterClosed().subscribe(dialogResult => {
        if (dialogResult) {
          this.cloneSingleProduct(data);
        }
      });
    }
  }

  openDetailsDialog(_id: string): void {
    const fData = this.allTableData.find(f => f._id === _id);
    this.dialog.open(TableDetailsDialogComponent, {
      data: fData,
      maxWidth: '800px',
      height: 'auto',
      maxHeight: '90vh'
    });
  }

  private deleteAllTrashByShop() {
    const subscription = this.productService.deleteAllTrashByShop()
      .subscribe({
        next: res => {
          if (res.success) {
            this.uiService.message(res.message, 'success');
            this.checkAndUpdateSelect();
            // fetch Data
            if (this.currentPage > 1) {
              this.router.navigate([], {queryParams: {page: 1}}).then();
            } else {
              this.reloadService.needRefreshData$();
              // this.filter = {status: 'trash'}
            }
            this.selectedTab = 'all';
            this.filter = null;
          } else {
            this.uiService.message(res.message, 'warn')
          }
        },
        error: err => {
          console.log(err)
        }
      });
    this.subscriptions.push(subscription);
  }

  private cloneSingleProduct(id: string) {
    const subscription = this.productService.cloneSingleProduct(id)
      .subscribe({
        next: res => {
          if (res.success) {
            this.uiService.message(res.message, 'success');
            this.reloadService.needRefreshData$();
          } else {
            this.uiService.message(res.message, 'warn');
          }
        },  error: err => {
          console.log(err)
        }
      });
    this.subscriptions.push(subscription);
  }


  /**
   * PAGINATION CHANGE
   * onPageChanged()
   */
  public onPageChanged(event: any) {
    this.currentPage = event;
    this.router.navigate([], {queryParams: {page: event}}).then();
  }

  /**
   * Gallery Image View
   * openGallery()
   * closeGallery()
   * copyToClipboard()
   */
  openGallery(event: any, images: string[], index?: number): void {
    event.stopPropagation();
    if (index) {
      this.selectedImageIndex = index;
    }
    this.galleryImages = images;
    this.isGalleryOpen = true;
    this.router.navigate([], {queryParams: {'gallery-image-view': true}, queryParamsHandling: 'merge'}).then();
  }

  closeGallery(): void {
    this.isGalleryOpen = false;
    this.router.navigate([], {queryParams: {'gallery-image-view': null}, queryParamsHandling: 'merge'}).then();
  }


  /**
   * Ui Essential
   * getStatusClass()
   * copyToClipboard()
   */
  getStatusClass(status: string) {
    if (status === 'publish') {
      return 'capsule-green';
    } else if (status === 'draft') {
      return 'capsule-orange';
    } else {
      return 'capsule-red';
    }
  }


  copyToClipboard($event: any, text: any): void {
    $event.stopPropagation();
    this.clipboard.copy(text);
    this.uiService.message('Text copied successfully.', 'success');
  }

  /**
   * ON Destroy
   */
  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub?.unsubscribe());
  }

  protected readonly event = event;
}
