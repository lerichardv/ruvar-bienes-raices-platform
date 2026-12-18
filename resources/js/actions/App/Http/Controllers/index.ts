import HomeController from './HomeController'
import RichTextImageController from './RichTextImageController'
import ProjectController from './ProjectController'
import ArchivedProjectController from './ArchivedProjectController'
import PropertyController from './PropertyController'
import ArchivedPropertyController from './ArchivedPropertyController'
import PropertyRequestController from './PropertyRequestController'
import PropertyRequestFollowUpController from './PropertyRequestFollowUpController'
import PropertyRequestEmailController from './PropertyRequestEmailController'
import PrequalificationController from './PrequalificationController'
import CustomerController from './CustomerController'
import PrequalificationResponseEmailController from './PrequalificationResponseEmailController'
import BankController from './BankController'
import FinancialCalculatorController from './FinancialCalculatorController'
import ArticleController from './ArticleController'
import ArchivedArticleController from './ArchivedArticleController'
import ArticleCategoryController from './ArticleCategoryController'
import AuthorController from './AuthorController'
import ArticleCommentController from './ArticleCommentController'
import SliderController from './SliderController'
import SlideController from './SlideController'
import SettingController from './SettingController'
import UserController from './UserController'
import RoleController from './RoleController'
import SearchController from './SearchController'
import BlogController from './BlogController'
import Settings from './Settings'

const Controllers = {
    HomeController: Object.assign(HomeController, HomeController),
    RichTextImageController: Object.assign(RichTextImageController, RichTextImageController),
    ProjectController: Object.assign(ProjectController, ProjectController),
    ArchivedProjectController: Object.assign(ArchivedProjectController, ArchivedProjectController),
    PropertyController: Object.assign(PropertyController, PropertyController),
    ArchivedPropertyController: Object.assign(ArchivedPropertyController, ArchivedPropertyController),
    PropertyRequestController: Object.assign(PropertyRequestController, PropertyRequestController),
    PropertyRequestFollowUpController: Object.assign(PropertyRequestFollowUpController, PropertyRequestFollowUpController),
    PropertyRequestEmailController: Object.assign(PropertyRequestEmailController, PropertyRequestEmailController),
    PrequalificationController: Object.assign(PrequalificationController, PrequalificationController),
    CustomerController: Object.assign(CustomerController, CustomerController),
    PrequalificationResponseEmailController: Object.assign(PrequalificationResponseEmailController, PrequalificationResponseEmailController),
    BankController: Object.assign(BankController, BankController),
    FinancialCalculatorController: Object.assign(FinancialCalculatorController, FinancialCalculatorController),
    ArticleController: Object.assign(ArticleController, ArticleController),
    ArchivedArticleController: Object.assign(ArchivedArticleController, ArchivedArticleController),
    ArticleCategoryController: Object.assign(ArticleCategoryController, ArticleCategoryController),
    AuthorController: Object.assign(AuthorController, AuthorController),
    ArticleCommentController: Object.assign(ArticleCommentController, ArticleCommentController),
    SliderController: Object.assign(SliderController, SliderController),
    SlideController: Object.assign(SlideController, SlideController),
    SettingController: Object.assign(SettingController, SettingController),
    UserController: Object.assign(UserController, UserController),
    RoleController: Object.assign(RoleController, RoleController),
    SearchController: Object.assign(SearchController, SearchController),
    BlogController: Object.assign(BlogController, BlogController),
    Settings: Object.assign(Settings, Settings),
}

export default Controllers